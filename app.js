const $=id=>document.getElementById(id);
const KEY="box-premier-league-v2";
const emptyState=()=>({players:[],matches:[],active:null});
let state=load(),deferredInstall=null;state.registrationRequests=state.registrationRequests||[];state.currentPlayerId=state.currentPlayerId||null;
function load(){try{const v=JSON.parse(localStorage.getItem(KEY));if(v)return v;const old=JSON.parse(localStorage.getItem("box-premier-league-v1"));return old?{players:old.players||[],matches:(old.matches||[]).map(m=>({...m,deliveries:(m.balls||[]).map(b=>({...b,inning:b.inning||m.innings||1,batterId:b.batterId||null,bowlerId:b.bowlerId||null})),balls:undefined})),active:old.active||null}:emptyState()}catch{return emptyState()}}
function save(){localStorage.setItem(KEY,JSON.stringify(state));$("saveStatus").textContent="Saved on this device"}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function tab(n){document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===n));document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===n));render()}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>tab(b.dataset.tab)));
$("playerForm").addEventListener("submit",e=>{e.preventDefault();let n=$("playerName").value.trim();if(!n)return;if(state.players.some(p=>p.name.toLowerCase()===n.toLowerCase()))return alert("That player already exists.");state.players.push({id:crypto.randomUUID(),name:n});$("playerName").value="";save();render()});
function removePlayer(id){if(state.matches.some(m=>[...m.teamA.players,...m.teamB.players].includes(id)))return alert("This player belongs to a recorded match. Keep them for historical statistics.");state.players=state.players.filter(p=>p.id!==id);save();render()}
function syncTeamChoices(){const a=$("teamAPlayers"),b=$("teamBPlayers");if(!a||!b)return;const aIds=new Set([...a.selectedOptions].map(o=>o.value)),bIds=new Set([...b.selectedOptions].map(o=>o.value));[...a.options].forEach(o=>{o.disabled=bIds.has(o.value)&&!o.selected});[...b.options].forEach(o=>{o.disabled=aIds.has(o.value)&&!o.selected});}
$("teamAPlayers").addEventListener("change",syncTeamChoices);$("teamBPlayers").addEventListener("change",syncTeamChoices);
function openMatch(){if(state.players.length<2)return alert("Add at least two players first.");["teamAPlayers","teamBPlayers"].forEach(id=>$(id).innerHTML=state.players.map(p=>'<option value="'+p.id+'">'+esc(p.name)+'</option>').join(""));syncTeamChoices();$("matchDialog").showModal()}
$("newMatchBtn").onclick=openMatch;$("closeDialog").onclick=()=>$("matchDialog").close();
$("matchForm").addEventListener("submit",e=>{e.preventDefault();const a=[...$("teamAPlayers").selectedOptions].map(o=>o.value),b=[...$("teamBPlayers").selectedOptions].map(o=>o.value);if(!a.length||!b.length)return alert("Select at least one player for each team.");if(a.some(x=>b.includes(x)))return alert("A player cannot be in both teams.");const m={id:crypto.randomUUID(),teamA:{name:$("teamA").value.trim()||"Team A",players:a},teamB:{name:$("teamB").value.trim()||"Team B",players:b},overs:Math.max(1,Math.min(50,Number($("oversInput").value)||6)),innings:1,deliveries:[],completed:false,created:new Date().toISOString(),battingOrder:{1:[],2:[]},bowlingOrder:{1:[],2:[]},striker:null,nonStriker:null,bowler:null};state.matches.unshift(m);state.active=m.id;save();$("matchDialog").close();tab("scoring");setupPlayers(m)});
function active(){return state.matches.find(m=>m.id===state.active&&!m.completed)||null}
function battingTeam(m){return m.innings===1?m.teamA:m.teamB}function bowlingTeam(m){return m.innings===1?m.teamB:m.teamA}
function inningBalls(m){return m.deliveries.filter(b=>b.inning===m.innings)}
function totalRuns(m,inn=m.innings){return m.deliveries.filter(b=>b.inning===inn).reduce((s,b)=>s+b.total,0)}
function totalWickets(m,inn=m.innings){return m.deliveries.filter(b=>b.inning===inn&&b.wicket).length}
function legalBalls(m,inn=m.innings){return m.deliveries.filter(b=>b.inning===inn&&b.legal).length}
function overText(n){return Math.floor(n/6)+"."+(n%6)}
function playerName(id){return state.players.find(p=>p.id===id)?.name||"—"}
function ensureControls(){if($("playerControls"))return;const host=$("scoreArea");const box=document.createElement("div");box.className="panel";box.id="playerControls";box.innerHTML='<div class="panel-head"><h3>Players on the field</h3><span class="pill">LIVE XI</span></div><div class="field-grid"><label>Striker<select id="strikerSelect"></select></label><label>Non-striker<select id="nonStrikerSelect"></select></label><label>Bowler<select id="bowlerSelect"></select></label></div><div class="extras-row"><button type="button" id="changeBowlerBtn" class="ghost">Change bowler (mid-over)</button></div><p class="hint">A bowler cannot bowl consecutive overs. If a bowler retires mid-over, choose any other player to complete the remaining deliveries.</p>';host.insertBefore(box,host.firstChild);["strikerSelect","nonStrikerSelect","bowlerSelect"].forEach(id=>$(id).addEventListener("change",()=>{const m=active();if(!m)return;m.striker=$("strikerSelect").value||null;m.nonStriker=$("nonStrikerSelect").value||null;m.bowler=$("bowlerSelect").value||null;save()}));$("changeBowlerBtn").addEventListener("click",()=>changeBowlerMidOver())}
function selectOptions(ids,selected){return '<option value="">Select player</option>'+ids.map(id=>'<option value="'+id+'" '+(id===selected?"selected":"")+'>'+esc(playerName(id))+'</option>').join("")}
function setupPlayers(m){ensureControls();const bat=battingTeam(m).players,bowl=bowlingTeam(m).players;const sel=(id,ids,current)=>{$(id).innerHTML=selectOptions(ids,current);};if(!m.striker)m.striker=bat[0]||null;if(!m.nonStriker)m.nonStriker=bat.find(x=>x!==m.striker)||null;if(!m.bowler)m.bowler=bowl[0]||null;sel("strikerSelect",bat,m.striker);sel("nonStrikerSelect",bat,m.striker);sel("nonStrikerSelect",bat,m.nonStriker);sel("bowlerSelect",bowl,m.bowler);save()}
function syncSelections(m){if(!m)return;const ids=["strikerSelect","nonStrikerSelect","bowlerSelect"];if(!$(ids[0]))return;m.striker=$(ids[0]).value||null;m.nonStriker=$(ids[1]).value||null;m.bowler=$(ids[2]).value||null}
function bowledInOver(m,overNo){return [...new Set(m.deliveries.filter(d=>d.inning===m.innings&&d.over===overNo&&d.bowlerId).map(d=>d.bowlerId))]}
function forbiddenNextOverBowlers(m){const completedOvers=Math.floor(legalBalls(m)/6);return completedOvers>0?new Set(bowledInOver(m,completedOvers-1)):new Set()}
function changeBowlerMidOver(){const m=active();if(!m)return;const completed=legalBalls(m);if(completed%6===0)return alert("A new over has not started yet. Select the next bowler after the previous over.");const options=bowlingTeam(m).players.filter(id=>id!==m.bowler);if(!options.length)return alert("No replacement bowler is available.");const choice=prompt("Select a replacement bowler for the remaining deliveries of this over:\n"+options.map((id,i)=>(i+1)+". "+playerName(id)).join("\n")+"\nEnter player number");const idx=Number(choice)-1;if(options[idx]){m.bowler=options[idx];save();render();}}
function pushDelivery(data){const m=active();if(!m)return;const completed=legalBalls(m);if(completed%6===0&&forbiddenNextOverBowlers(m).has(m.bowler))return alert("This player bowled the previous over and cannot bowl consecutive overs. Select another bowler.");if(data.extra==="wide"){const previous=inningBalls(m);let consecutiveWides=0;for(let i=previous.length-1;i>=0&&!previous[i].legal;i--){if(previous[i].extra==="wide")consecutiveWides++;}const penalty=consecutiveWides===0?0:1;data={...data,total:penalty,extraRuns:penalty,label:penalty?"Wd+1":"Wd"};}syncSelections(m);if(!m.striker||!m.nonStriker||!m.bowler)return alert("Select striker, non-striker and bowler before scoring.");if(m.striker===m.nonStriker)return alert("Striker and non-striker must be different.");if(legalBalls(m)>=m.overs*6)return alert("Overs completed. End the innings to continue.");const d={id:crypto.randomUUID(),inning:m.innings,over:Math.floor(legalBalls(m)/6),ball:legalBalls(m)%6+1,batterId:m.striker,bowlerId:m.bowler,...data};m.deliveries.push(d);if((d.total%2)===1)[m.striker,m.nonStriker]=[m.nonStriker,m.striker];if(d.legal&&legalBalls(m)%6===0){[m.striker,m.nonStriker]=[m.nonStriker,m.striker];m.bowler=null;}if(d.wicket){if(d.dismissal!=="Run out"&&d.dismissal!=="Retired hurt"&&d.dismissal!=="Obstructing the field"){}m.striker=null;}save();render();if(d.wicket)chooseNextBatter(m);else if(d.legal&&legalBalls(m)%6===0)promptNextBowler(m)}
function chooseNextBatter(m){const used=new Set(m.deliveries.filter(d=>d.inning===m.innings).map(d=>d.batterId));const available=battingTeam(m).players.filter(id=>!used.has(id));if(!available.length||totalWickets(m)>=battingTeam(m).players.length-1){alert("All out. End the innings when ready.");return;}const choice=prompt("Next batter: "+available.map((id,i)=>(i+1)+". "+playerName(id)).join(" | ")+"\nEnter player number");const idx=Number(choice)-1;if(available[idx]){m.striker=available[idx];save();render()}}
function promptNextBowler(m){const forbidden=forbiddenNextOverBowlers(m);const options=bowlingTeam(m).players.filter(id=>!forbidden.has(id));const choice=prompt("End of over. Select next bowler:\n"+options.map((id,i)=>(i+1)+". "+playerName(id)).join("\n")+"\nEnter player number");const idx=Number(choice)-1;if(options[idx]){m.bowler=options[idx];save();render()}else{m.bowler=null;save();render();alert("Select an eligible bowler before recording the next delivery.")}}
document.querySelectorAll("[data-run]").forEach(b=>b.onclick=()=>pushDelivery({bat:Number(b.dataset.run),total:Number(b.dataset.run),extra:null,extraRuns:0,legal:true,wicket:false,label:b.dataset.run=== "0"?"•":b.dataset.run}));
document.querySelectorAll("[data-extra]").forEach(b=>b.onclick=()=>{const x=b.dataset.extra;let runs=0;if(x==="bye"||x==="legbye")runs=Math.max(1,Math.min(4,Number(prompt("How many "+(x==="bye"?"byes":"leg byes")+"?","1"))||1));const isWide=x==="wide",isNoBall=x==="noball";pushDelivery({bat:0,total:(isWide||isNoBall?1:0)+runs,extra:x,extraRuns:(isWide||isNoBall?1:0)+runs,legal:!isWide&&!isNoBall,wicket:false,label:isWide?"Wd":isNoBall?"Nb":x==="bye"?"B"+runs:"Lb"+runs})});
$("wicketBtn").onclick=()=>{const m=active();if(!m)return;const dismissal=prompt("Dismissal type: Bowled, Caught, Run out, Stumped, LBW, Hit wicket, Retired hurt","Bowled")||"Bowled";const credited=!["Run out","Retired hurt","Obstructing the field"].includes(dismissal);pushDelivery({bat:0,total:0,extra:null,extraRuns:0,legal:true,wicket:true,dismissal,credited,label:"W"});};
$("undoBtn").onclick=()=>{const m=active();if(!m||!m.deliveries.length)return;const i=m.deliveries.map((d,n)=>d.inning===m.innings?n:-1).filter(n=>n>=0).pop();if(i===undefined)return;m.deliveries.splice(i,1);m.striker=null;m.nonStriker=null;m.bowler=null;save();render();setupPlayers(m);alert("Last delivery removed. Please confirm the batter and bowler selections.")};
$("endInningsBtn").onclick=()=>{const m=active();if(!m)return;if(m.innings===1){m.firstInnings={runs:totalRuns(m,1),wickets:totalWickets(m,1),balls:legalBalls(m,1),team:m.teamA.name};m.innings=2;m.striker=null;m.nonStriker=null;m.bowler=null;save();render();setupPlayers(m);alert("Innings 1 complete. "+m.teamB.name+" need "+(m.firstInnings.runs+1)+" to win.")}else{const a=m.firstInnings.runs,b=totalRuns(m,2);m.completed=true;m.result=b>a?m.teamB.name+" won by "+Math.max(0,battingTeam(m).players.length-1-totalWickets(m))+" wickets":b===a?"Match tied":m.teamA.name+" won by "+(a-b)+" runs";state.active=null;save();render();alert("Match completed: "+m.result)}};
function render(){renderDashboard();renderPlayers();renderScoring();renderStats();renderPersonalDashboard();renderLeagueCentre();renderAdminCentre()}
function renderDashboard(){const total=state.matches.reduce((s,m)=>s+m.deliveries.reduce((x,b)=>x+b.total,0),0);$("metricPlayers").textContent=state.players.length;$("metricMatches").textContent=state.matches.length;$("metricRuns").textContent=total;const list=state.matches.slice(0,5);$("recentMatches").innerHTML=list.length?list.map(m=>'<div class="board-row"><div><strong>'+esc(m.teamA.name)+' vs '+esc(m.teamB.name)+'</strong><br><small>'+new Date(m.created).toLocaleDateString()+' · '+m.overs+' overs</small></div><span>'+(m.completed?"Completed":m.id===state.active?"In progress":"Not started")+'</span><button class="ghost" onclick="resumeMatch(\''+m.id+'\')">Open</button></div>').join(""):"No matches yet. Start your first match."}
function renderPlayers(){$("playerList").innerHTML=state.players.length?state.players.map(p=>'<div class="player-row"><div><div class="player-name">'+esc(p.name)+'</div><div class="player-sub">Squad member</div></div><button class="remove" onclick="removePlayer(\''+p.id+'\')">Remove</button></div>').join(""):"<div class='empty'>Add your first player to build the squad.</div>"}
function renderScoring(){const m=active();$("noMatch").classList.toggle("hidden",!!m);$("scoreArea").classList.toggle("hidden",!m);if(!m)return;ensureControls();setupPlayers(m);const r=totalRuns(m),w=totalWickets(m),l=legalBalls(m);$("inningsLabel").textContent="INNINGS "+m.innings;$("oversLimit").textContent=m.overs+" OVERS";$("battingName").textContent=battingTeam(m).name;$("scoreRuns").textContent=r;$("scoreWickets").textContent=w;$("scoreOvers").textContent=overText(l)+" overs";$("runRate").textContent=l?(r/(l/6)).toFixed(2):"0.00";$("ballCount").textContent=inningBalls(m).length+" BALLS";const t=$("targetLine");if(m.innings===2&&m.firstInnings){t.classList.remove("hidden");t.textContent="TARGET: "+(m.firstInnings.runs+1)+" RUNS · NEED "+Math.max(0,m.firstInnings.runs+1-r)+" FROM "+Math.max(0,m.overs*6-l)+" BALLS"}else t.classList.add("hidden");$("ballHistory").innerHTML=inningBalls(m).length?inningBalls(m).map((b,i)=>'<span class="ball-chip" title="'+esc(b.dismissal||b.extra||"")+'">'+(b.over+1)+"."+b.ball+" "+esc(b.label)+"</span>").join(""):"No deliveries recorded."}
function playerStats(){const out={};state.players.forEach(p=>out[p.id]={id:p.id,name:p.name,runs:0,balls:0,fours:0,sixes:0,wickets:0,bowledBalls:0,conceded:0,dots:0,catches:0,runouts:0,stumpings:0});state.matches.forEach(m=>m.deliveries.forEach(d=>{const bat=out[d.batterId],bowl=out[d.bowlerId];if(bat){bat.runs+=d.bat||0;if(d.extra!=="wide")bat.balls++;if(d.bat===4)bat.fours++;if(d.bat===6)bat.sixes++;}if(bowl){if(d.legal)bowl.bowledBalls++;if(d.extra!=="bye"&&d.extra!=="legbye")bowl.conceded+=d.total;if(d.total===0&&d.legal)bowl.dots++;if(d.wicket&&d.credited)bowl.wickets++;}if(d.wicket&&d.dismissal==="Caught"&&bowl)bowl.catches++;if(d.wicket&&d.dismissal==="Run out"&&bat)bat.runouts++;if(d.wicket&&d.dismissal==="Stumped"&&bat)bat.stumpings++;}));return Object.values(out)}
function renderStats(){const rows=playerStats().sort((a,b)=>b.runs-a.runs);$("battingBoard").innerHTML=rows.length?'<div class="stat-table"><div class="stat-head"><span>PLAYER</span><span>R</span><span>B</span><span>4s</span><span>6s</span><span>SR</span></div>'+rows.map(p=>'<div class="stat-line"><b>'+esc(p.name)+'</b><span>'+p.runs+'</span><span>'+p.balls+'</span><span>'+p.fours+'</span><span>'+p.sixes+'</span><span>'+(p.balls?(p.runs/p.balls*100).toFixed(1):"0.0")+'</span></div>').join("")+'</div>':"No players added.";const done=state.matches.filter(m=>m.completed);$("resultsBoard").innerHTML=done.length?done.map(m=>'<div class="board-row"><strong>'+esc(m.result||"Match completed")+'</strong><small>'+new Date(m.created).toLocaleDateString()+'</small></div>').join(""):"No completed matches yet."}

function renderPersonalDashboard(){
 const sel=$("profilePlayerSelect");if(!sel)return;
 const previous=state.currentPlayerId;
 sel.innerHTML='<option value="">Select a player</option>'+state.players.map(p=>'<option value="'+p.id+'">'+esc(p.name)+'</option>').join("");
 if(state.players.some(p=>p.id===previous))sel.value=previous;else if(state.players.length){state.currentPlayerId=state.players[0].id;sel.value=state.currentPlayerId}else{state.currentPlayerId=null}
 sel.onchange=()=>{state.currentPlayerId=sel.value||null;save();renderPersonalDashboard()};
 const host=$("personalDashboard");if(!host)return;
 const p=playerStats().find(x=>x.id===state.currentPlayerId);
 if(!p){host.className="personal-grid empty";host.textContent="Select a player to preview their personal BPL dashboard.";return}
 const sr=p.balls?(p.runs/p.balls*100).toFixed(1):"0.0";
 const avg=p.wickets? (p.runs/p.wickets).toFixed(1):(p.runs?"—":"0.0");
 const econ=p.bowledBalls?(p.conceded/(p.bowledBalls/6)).toFixed(2):"0.00";
 const rank=playerStats().sort((a,b)=>b.runs-a.runs).findIndex(x=>x.id===p.id)+1;
 const awards=[];
 if(p.fours+p.sixes>0)awards.push((p.fours+p.sixes)+" boundaries");
 if(p.catches)awards.push(p.catches+" catches");
 if(p.runouts)awards.push(p.runouts+" run-outs");
 host.className="personal-grid";
 host.innerHTML='<div class="profile-banner"><div><p class="eyebrow">PLAYER PROFILE</p><h3>'+esc(p.name)+'</h3><span>Season performance snapshot</span></div><div class="profile-rank">#'+rank+'<small>RUNS RANK</small></div></div><div class="profile-metrics"><article class="metric"><span>Runs</span><strong>'+p.runs+'</strong><small>'+p.balls+' balls faced</small></article><article class="metric"><span>Wickets</span><strong>'+p.wickets+'</strong><small>Bowler-credited</small></article><article class="metric"><span>Strike rate</span><strong>'+sr+'</strong><small>Runs per 100 balls</small></article><article class="metric"><span>Batting average</span><strong>'+avg+'</strong><small>Runs per credited wicket</small></article><article class="metric"><span>Economy</span><strong>'+econ+'</strong><small>Runs per 6 legal balls</small></article><article class="metric"><span>Boundaries</span><strong>'+(p.fours+p.sixes)+'</strong><small>'+p.fours+' fours · '+p.sixes+' sixes</small></article></div><div class="panel"><div class="panel-head"><h3>Fielding contributions</h3></div><div class="profile-facts"><span>Catches <b>'+p.catches+'</b></span><span>Run-outs <b>'+p.runouts+'</b></span><span>Stumpings <b>'+p.stumpings+'</b></span></div></div><div class="panel"><div class="panel-head"><h3>Achievements & awards</h3></div><p class="hint">'+(awards.length?esc(awards.join(" · ")):"Your achievements will appear as you play.")+'</p></div>';
}
function renderLeagueCentre(){
 const players=playerStats(),done=state.matches.filter(m=>m.completed);
 if($("leaguePlayers"))$("leaguePlayers").textContent=state.players.length;
 if($("leagueMatches"))$("leagueMatches").textContent=done.length;
 if($("leagueRuns"))$("leagueRuns").textContent=state.matches.reduce((s,m)=>s+m.deliveries.reduce((x,d)=>x+d.total,0),0);
 const board=$("leagueLeaderboard");
 if(board){const rows=players.sort((a,b)=>b.runs-a.runs||b.wickets-a.wickets);board.innerHTML=rows.length?'<div class="league-table"><div class="league-row league-head"><span>RANK / PLAYER</span><span>RUNS</span><span>WICKETS</span><span>SR</span></div>'+rows.map((p,i)=>'<div class="league-row"><b>#'+(i+1)+' '+esc(p.name)+'</b><span>'+p.runs+'</span><span>'+p.wickets+'</span><span>'+(p.balls?(p.runs/p.balls*100).toFixed(1):"0.0")+'</span></div>').join("")+'</div>':"Add players to start the leaderboard."}
 const results=$("leagueResults");if(results)results.innerHTML=done.length?done.slice(0,8).map(m=>'<div class="board-row"><strong>'+esc(m.teamA.name)+' vs '+esc(m.teamB.name)+'</strong><span>'+esc(m.result||"Completed")+'</span></div>').join(""):"No completed matches yet.";
}
async function renderAdminCentre(){
 const queue=$("registrationQueue");if(!queue)return;
 const auth=window.bplAuth;
 if(!auth||auth.profile.role!=="admin"){queue.textContent="Admin access only.";return;}
 queue.textContent="Loading registration requests…";
 const {data,error}=await auth.client.from("registration_requests")
   .select("id,display_name,playing_style,status,created_at")
   .order("created_at",{ascending:false}).limit(100);
 if(error){queue.textContent="Could not load requests: "+error.message;return;}
 const rows=data||[],pending=rows.filter(r=>r.status==="pending");
 $("pendingCount").textContent=pending.length+" PENDING";
 queue.innerHTML=rows.length?rows.map(r=>'<div class="request-row"><div><strong>'+esc(r.display_name)+'</strong><small>'+esc(r.playing_style.replace("_"," "))+' · '+esc(r.status)+' · '+new Date(r.created_at).toLocaleDateString()+'</small></div>'+(r.status==="pending"?'<div class="request-actions"><button class="primary" onclick="approveCloudRequest(\''+r.id+'\')">Approve & issue code</button><button class="remove" onclick="rejectCloudRequest(\''+r.id+'\')">Reject</button></div>':'<span class="pill">'+esc(r.status.toUpperCase())+'</span>')+'</div>').join(""):"No registration requests yet.";
}
window.approveCloudRequest=async id=>{
 const auth=window.bplAuth;if(!auth||auth.profile.role!=="admin")return alert("Admin access required.");
 const {data,error}=await auth.client.functions.invoke("approve-player",{body:{request_id:id}});
 if(error||!data?.access_code)return alert(data?.error||error?.message||"Could not approve this player.");
 let copied=false;try{await navigator.clipboard.writeText(data.access_code);copied=true;}catch{}
 alert(data.player_name+" is approved.\\n\\nPermanent player code:\\n"+data.access_code+"\\n\\n"+(copied?"Code copied to clipboard. ":"Copy and share this code privately. ")+"It will not be shown again.");
 await renderAdminCentre();
};
window.rejectCloudRequest=async id=>{
 const auth=window.bplAuth;if(!auth||auth.profile.role!=="admin")return alert("Admin access required.");
 const {error}=await auth.client.from("registration_requests").update({status:"rejected",reviewed_at:new Date().toISOString(),reviewed_by:auth.session.user.id}).eq("id",id).eq("status","pending");
 if(error)return alert("Could not reject request: "+error.message);
 await renderAdminCentre();
};
$("registrationForm")?.addEventListener("submit",async e=>{
 e.preventDefault();
 const auth=window.bplAuth;if(!auth)return alert("Sign in first.");
 const display_name=$("requestName").value.trim(),playing_style=$("requestStyle").value;
 if(display_name.length<2)return alert("Enter your player name.");
 const {error}=await auth.client.from("registration_requests").insert({display_name,playing_style});
 if(error)return alert(error.code==="23505"?"A request or player with this name already exists.":error.message);
 $("registrationForm").reset();alert("Registration request submitted for admin review.");
});

window.removePlayer=removePlayer;window.resumeMatch=id=>{const m=state.matches.find(x=>x.id===id);if(!m)return;if(m.completed)return alert("This match is completed.");state.active=id;save();tab("scoring");setupPlayers(m)};
render();
window.addEventListener("bpl-auth-ready",async e=>{
  const auth=e.detail;
  try{
    const {data,error}=await auth.client.from("profiles").select("user_id,display_name,playing_style,role").eq("approval_status","approved");
    if(error) throw error;
    (data||[]).forEach(profile=>{
      const existing=state.players.find(p=>p.name.trim().toLowerCase()===profile.display_name.trim().toLowerCase());
      if(existing){existing.authUserId=profile.user_id;existing.style=profile.playing_style;}
      else state.players.push({id:profile.user_id,authUserId:profile.user_id,name:profile.display_name,style:profile.playing_style});
    });
    save();render();await renderAdminCentre();
  }catch(err){console.error("BPL player sync:",err);$("saveStatus").textContent="Cloud player sync needs attention";}
});
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("installBtn").classList.remove("hidden")});
$("installBtn").onclick=async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("installBtn").classList.add("hidden")};
