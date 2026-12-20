(()=> {
const c=window.ARCHIVE_CONFIG||{},$=id=>document.getElementById(id);
const release=new Date(c.RELEASE_AT||"2031-01-01T00:00:00+05:30");
const ready=!!(c.SUPABASE_URL&&c.SUPABASE_ANON_KEY&&window.supabase);
const api=(c.ARCHIVE_API_URL||"").replace(/\/$/,"");
function tick(){
 const ms=Math.max(0,release.getTime()-Date.now());
 const values={days:Math.floor(ms/86400000),hours:Math.floor(ms/3600000)%24,minutes:Math.floor(ms/60000)%60,seconds:Math.floor(ms/1000)%60};
 Object.keys(values).forEach(k=>$(k).textContent=k==="days"?values[k].toLocaleString():String(values[k]).padStart(2,"0"));
}
tick();setInterval(tick,1000);
if(!ready){$("auth-message").textContent="Sign-in setup is incomplete. The archive remains sealed.";return;}
const sb=window.supabase.createClient(c.SUPABASE_URL,c.SUPABASE_ANON_KEY);
const authMessage=$("auth-message"),archiveMessage=$("archive-message");
$("auth-form").addEventListener("submit",async e=>{
 e.preventDefault();authMessage.textContent="Sending your secure sign-in link…";
 const {error}=await sb.auth.signInWithOtp({email:$("email").value.trim(),options:{emailRedirectTo:location.href}});
 authMessage.textContent=error?error.message:"Check your inbox for the sign-in link.";
});
$("signout").addEventListener("click",async()=>{
 $("master-video").removeAttribute("src");$("master-video").load();
 await sb.auth.signOut();$("archive-panel").classList.add("hidden");$("auth-panel").classList.remove("hidden");
});
async function checkArchive(session){
 $("auth-panel").classList.add("hidden");$("archive-panel").classList.remove("hidden");
 $("locked-state").classList.remove("hidden");$("video-state").classList.add("hidden");
 $("archive-heading").textContent="The archive is sealed.";
 archiveMessage.textContent="Checking your approved batch access…";
 if(!api){archiveMessage.textContent="The secure archive service has not been connected yet. Your video remains private.";return;}
 try{
  const res=await fetch(api+"/api/archive/status",{headers:{Authorization:"Bearer "+session.access_token}});
  const data=await res.json();
  if(!res.ok)throw new Error(data.error||"Unable to verify archive access.");
  if(!data.approved){archiveMessage.textContent="This account is not yet approved for the batch archive. Please contact the school administrator and student organising team.";return;}
  if(!data.released){archiveMessage.textContent="Your batch access is approved. The film is sealed until 1 January 2031 at midnight IST.";return;}
  archiveMessage.textContent="The archive is open. Preparing your private playback…";
  const ticketRes=await fetch(api+"/api/archive/ticket",{method:"POST",headers:{Authorization:"Bearer "+session.access_token}});
  const ticketData=await ticketRes.json();
  if(!ticketRes.ok)throw new Error(ticketData.error||"Playback is not available yet.");
  $("master-video").src=api+"/video?ticket="+encodeURIComponent(ticketData.ticket);
  $("archive-heading").textContent="A message from 2027.";
  $("locked-state").classList.add("hidden");$("video-state").classList.remove("hidden");
  archiveMessage.textContent="The ARCHIVE 2031 master film is now available.";
 }catch(err){archiveMessage.textContent=err.message||"The secure archive service could not be reached. Please try again later.";}
}
async function refresh(){
 const {data:{session}}=await sb.auth.getSession();
 if(session)await checkArchive(session);
 else{$("archive-panel").classList.add("hidden");$("auth-panel").classList.remove("hidden");}
}
sb.auth.onAuthStateChange((_event,session)=>{if(session)checkArchive(session);else{$("archive-panel").classList.add("hidden");$("auth-panel").classList.remove("hidden");}});
refresh();
})();