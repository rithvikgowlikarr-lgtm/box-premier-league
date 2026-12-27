(() => {
  const SUPABASE_URL = "https://lqobpalleaonpripwjbf.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_1vjeGy6NppTqBrsD49aNtg_f8BPW70J";
  const client = window.supabase?.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  const $ = id => document.getElementById(id);
  let pendingPhone = "";
  let verifiedSession = null;
  const say = (message, error=false) => {
    const el=$("authMessage"); if(el){el.textContent=message;el.className=error?"auth-message error":"auth-message";}
  };
  const normalizePhone = value => {
    const raw=value.trim().replace(/[\s()-]/g,"");
    if(/^\+\d{10,15}$/.test(raw)) return raw;
    const digits=raw.replace(/\D/g,"");
    if(/^\d{10}$/.test(digits)) return "+91"+digits;
    if(/^91\d{10}$/.test(digits)) return "+"+digits;
    throw new Error("Enter a valid 10-digit Indian mobile number.");
  };
  function showGate(show) {
    $("authGate")?.classList.toggle("hidden",!show);
    document.querySelector("main.shell")?.classList.toggle("hidden",show);
    document.querySelector("footer")?.classList.toggle("hidden",show);
  }
  async function checkProfile(session) {
    verifiedSession=session;
    const {data,error}=await client.from("profiles").select("user_id,display_name,playing_style,approval_status,role").eq("user_id",session.user.id).maybeSingle();
    if(error) throw error;
    if(!data) {
      const name=$("authName").value.trim();
      const style=$("authStyle").value;
      if(!name) { say("OTP verified. Enter your player name and playing style, then submit registration."); $("authRegistration").classList.remove("hidden"); $("authCreateProfile").classList.remove("hidden"); return null; }
      const {data:created,error:insertError}=await client.from("profiles").insert({
        user_id:session.user.id,display_name:name,playing_style:style,approval_status:"pending",role:"player"
      }).select().single();
      if(insertError) throw insertError;
      return created;
    }
    return data;
  }
  async function enterApp(session, profile) {
    if(!profile) return;
    if(profile.approval_status==="pending") { showGate(true); $("authSignOut")?.classList.remove("hidden"); say("Your phone is verified. Your registration is waiting for admin approval."); return; }
    if(profile.approval_status==="rejected") { await client.auth.signOut(); showGate(true); say("Your registration was not approved. Please contact the league admin.",true); return; }
    window.bplAuth={client,session,profile};
    document.body.dataset.bplRole=profile.role;
    showGate(false);
    document.querySelectorAll('[data-tab="admin"]').forEach(el=>el.classList.toggle("hidden",profile.role!=="admin"));
    $("authAccount")?.classList.remove("hidden");
    $("authSignOut")?.classList.remove("hidden");
    if($("authAccount")) $("authAccount").textContent=profile.display_name+" · "+profile.role;
    window.dispatchEvent(new CustomEvent("bpl-auth-ready",{detail:window.bplAuth}));
  }
  async function resume(session) {
    try { const profile=await checkProfile(session); await enterApp(session,profile); }
    catch(e) { showGate(true); say(e.message||"Could not load your BPL profile.",true); }
  }
  async function sendOtp() {
    try {
      if(!client) throw new Error("Authentication library did not load. Refresh and try again.");
      pendingPhone=normalizePhone($("authPhone").value);
      const {error}=await client.auth.signInWithOtp({phone:pendingPhone});
      if(error) throw error;
      $("authOtpStep").classList.remove("hidden");
      $("authSendOtp").classList.add("hidden");
      say("OTP sent to "+pendingPhone+". Enter the 6-digit code.");
    } catch(e) { say(e.message||"Unable to send OTP.",true); }
  }
  async function verifyOtp() {
    try {
      const token=$("authOtp").value.trim();
      if(!/^\d{6}$/.test(token)) throw new Error("Enter the 6-digit OTP.");
      const {data,error}=await client.auth.verifyOtp({phone:pendingPhone,token,type:"sms"});
      if(error) throw error;
      const profile=await checkProfile(data.session);
      if(profile) await enterApp(data.session,profile);
    } catch(e) { say(e.message||"OTP verification failed.",true); }
  }
  document.addEventListener("DOMContentLoaded",async()=>{
    if(!client){showGate(true);say("Could not initialize secure login.",true);return;}
    $("authSendOtp")?.addEventListener("click",sendOtp);
    $("authVerifyOtp")?.addEventListener("click",verifyOtp);
    $("authResend")?.addEventListener("click",sendOtp);
    $("authCreateProfile")?.addEventListener("click",async()=>{
      try { if(!verifiedSession) throw new Error("Verify your phone first."); const name=$("authName").value.trim(); if(name.length<2) throw new Error("Enter your full name."); const {data,error}=await client.from("profiles").insert({user_id:verifiedSession.user.id,display_name:name,playing_style:$("authStyle").value,approval_status:"pending",role:"player"}).select().single(); if(error) throw error; $("authCreateProfile").classList.add("hidden"); await enterApp(verifiedSession,data); } catch(e){say(e.message||"Could not submit registration.",true);} });
    $("authSignOut")?.addEventListener("click",async()=>{await client.auth.signOut();window.bplAuth=null;showGate(true);$("authAccount")?.classList.add("hidden");$("authSignOut")?.classList.add("hidden");});
    const {data:{session}}=await client.auth.getSession();
    if(session) await resume(session); else showGate(true);
    client.auth.onAuthStateChange((_event,session)=>{if(!session){window.bplAuth=null;showGate(true);}});
  });
})();