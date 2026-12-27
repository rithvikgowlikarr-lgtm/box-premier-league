(() => {
  const SUPABASE_URL = "https://lqobpalleaonpripwjbf.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_1vjeGy6NppTqBrsD49aNtg_f8BPW70J";
  const client = window.supabase?.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  const $ = id => document.getElementById(id);
  const say = (message, error = false) => {
    const el = $("authMessage");
    if (el) { el.textContent = message; el.className = error ? "auth-message error" : "auth-message"; }
  };
  function showGate(show) {
    $("authGate")?.classList.toggle("hidden", !show);
    document.querySelector("main.shell")?.classList.toggle("hidden", show);
    document.querySelector("footer")?.classList.toggle("hidden", show);
  }
  async function enterApp(session) {
    const { data: profile, error } = await client.from("profiles")
      .select("user_id,display_name,playing_style,approval_status,role")
      .eq("user_id", session.user.id).maybeSingle();
    if (error || !profile || profile.approval_status !== "approved") {
      await client.auth.signOut();
      showGate(true);
      say("This account is not approved for BPL. Contact the league admin.", true);
      return;
    }
    window.bplAuth = { client, session, profile };
    document.body.dataset.bplRole = profile.role;
    showGate(false);
    document.querySelectorAll('[data-tab="admin"]').forEach(el => el.classList.toggle("hidden", profile.role !== "admin"));
    $("authAccount")?.classList.remove("hidden");
    $("authSignOut")?.classList.remove("hidden");
    if ($("authAccount")) $("authAccount").textContent = profile.display_name + " · " + profile.role;
    window.dispatchEvent(new CustomEvent("bpl-auth-ready", { detail: window.bplAuth }));
  }

  async function initializeFirstAdmin(e) {
    e.preventDefault();
    const name = $("setupAdminName").value.trim();
    const setup_token = $("setupToken").value.trim();
    $("setupAdminButton").disabled = true;
    say("Creating the first BPL admin account…");
    try {
      const { data, error } = await client.functions.invoke("initialize-first-admin", {
        body: { name, email: "rithvikgowlikarr@gmail.com", setup_token }
      });
      if (error || !data?.access_code) throw new Error(data?.error || error?.message || "Could not initialize admin.");
      $("setupToken").value = "";
      $("adminCodeResult").classList.remove("hidden");
      $("adminCodeValue").textContent = data.access_code;
      $("adminCodeHint").textContent = "Save this code securely. It will only be shown once.";
      $("loginName").value = data.admin_name;
      $("loginCode").value = data.access_code;
      say("First admin account created. Signing you in…");
      const loginResult = await client.functions.invoke("player-login", { body: { name: data.admin_name, code: data.access_code } });
      if (loginResult.error || !loginResult.data?.session) throw new Error("Admin created. Save the code above, then sign in manually.");
      const { data: sessionData, error: sessionError } = await client.auth.setSession({
        access_token: loginResult.data.session.access_token,
        refresh_token: loginResult.data.session.refresh_token
      });
      if (sessionError || !sessionData.session) throw sessionError || new Error("Admin created. Save the code above and sign in manually.");
      await enterApp(sessionData.session);
    } catch (err) {
      say(err.message || "Unable to initialize the admin account.", true);
    } finally {
      $("setupAdminButton").disabled = false;
    }
  }

  async function login(e) {
    e.preventDefault();
    const name = $("loginName").value.trim();
    const code = $("loginCode").value.toUpperCase().replace(/[\s-]/g, "");
    if (name.length < 2 || !/^[A-HJ-NP-Z2-9]{12}$/.test(code)) {
      say("Enter your registered name and 12-character player code.", true);
      return;
    }
    $("loginButton").disabled = true;
    say("Checking your player code…");
    try {
      const { data, error } = await client.functions.invoke("player-login", { body: { name, code } });
      if (error || !data?.session) throw new Error(data?.error || "Name or access code is incorrect.");
      const { data: sessionData, error: sessionError } = await client.auth.setSession({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token
      });
      if (sessionError || !sessionData.session) throw sessionError || new Error("Could not start your BPL session.");
      await enterApp(sessionData.session);
    } catch (err) {
      say(err.message || "Unable to sign in. Please try again.", true);
    } finally {
      $("loginButton").disabled = false;
    }
  }
  async function requestJoin(e) {
    e.preventDefault();
    const name = $("joinName").value.trim();
    const style = $("joinStyle").value;
    if (name.length < 2) { say("Enter your name to request access.", true); return; }
    $("joinButton").disabled = true;
    try {
      const { error } = await client.from("registration_requests").insert({
        display_name: name, playing_style: style
      });
      if (error) {
        if (error.code === "23505") throw new Error("A request or player with this name already exists.");
        throw error;
      }
      $("joinRequestForm").reset();
      say("Request submitted. The admin will review it and share your permanent player code if approved.");
    } catch (err) {
      say(err.message || "Could not submit your request. Please try again.", true);
    } finally {
      $("joinButton").disabled = false;
    }
  }
  document.addEventListener("DOMContentLoaded", async () => {
    if (!client) { showGate(true); say("Could not initialize BPL login. Refresh and try again.", true); return; }
    $("loginForm")?.addEventListener("submit", login);
    $("firstAdminSetupForm")?.addEventListener("submit", initializeFirstAdmin);
    $("joinRequestForm")?.addEventListener("submit", requestJoin);
    $("authSignOut")?.addEventListener("click", async () => {
      await client.auth.signOut();
      window.bplAuth = null;
      document.body.dataset.bplRole = "";
      $("authAccount")?.classList.add("hidden");
      $("authSignOut")?.classList.add("hidden");
      showGate(true);
      say("You have signed out.");
    });
    const { data: { session } } = await client.auth.getSession();
    if (session) await enterApp(session); else showGate(true);
    client.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        window.bplAuth = null;
        document.body.dataset.bplRole = "";
        showGate(true);
      }
    });
  });
})();