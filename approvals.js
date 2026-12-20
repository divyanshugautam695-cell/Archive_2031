(()=>{
const c=window.ARCHIVE_CONFIG||{},$=id=>document.getElementById(id),api=(c.ARCHIVE_API_URL||"").replace(/\/$/,"");
if(!window.supabase||!c.SUPABASE_URL||!c.SUPABASE_ANON_KEY){$("login-message").textContent="Supabase sign-in configuration is missing.";return;}
const sb=window.supabase.createClient(c.SUPABASE_URL,c.SUPABASE_ANON_KEY);
let session=null;
async function call(path,options={}){
 const response=await fetch(api+path,{...options,headers:{Authorization:"Bearer "+session.access_token,...(options.headers||{})}});
 const data=await response.json().catch(()=>({error:"Unexpected server response."}));
 if(!response.ok)throw new Error(data.error||"Request failed ("+response.status+").");
 return data;
}
async function refresh(){
 const {data}=await sb.auth.getSession();session=data.session;
 $("login-panel").classList.toggle("hidden",!!session);$("approval-panel").classList.toggle("hidden",!session);
}
async function lookup(){
 const email=$("student-email").value.trim().toLowerCase();if(!email||!session||!api)return;
 try{
  const data=await call("/api/admin/approval-status?email="+encodeURIComponent(email));
  $("approval-status").textContent="School approval: "+(data.schoolApproved?"RECORDED":"PENDING")+" · Student organiser approval: "+(data.organiserApproved?"RECORDED":"PENDING");
 }catch(err){$("approval-status").textContent=err.message;}
}
$("login-form").addEventListener("submit",async e=>{
 e.preventDefault();$("login-message").textContent="Sending sign-in link…";
 const {error}=await sb.auth.signInWithOtp({email:$("login-email").value.trim(),options:{emailRedirectTo:location.href}});
 $("login-message").textContent=error?error.message:"Check your email for the secure sign-in link.";
});
$("student-email").addEventListener("change",lookup);
$("approval-form").addEventListener("submit",async e=>{
 e.preventDefault();$("approval-message").textContent="Recording your approval…";
 try{
  await call("/api/admin/approve",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:$("student-email").value.trim(),action:"approve"})});
  $("approval-message").textContent="Your approval has been recorded. The other approver must also approve this email before access is granted.";
  await lookup();
 }catch(err){$("approval-message").textContent=err.message;}
});
$("revoke").addEventListener("click",async()=>{
 $("approval-message").textContent="Revoking your approval…";
 try{
  await call("/api/admin/approve",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:$("student-email").value.trim(),action:"revoke"})});
  $("approval-message").textContent="Your role's approval has been revoked. This blocks archive access until it is approved again.";
  await lookup();
 }catch(err){$("approval-message").textContent=err.message;}
});
$("signout").addEventListener("click",async()=>{await sb.auth.signOut();});
sb.auth.onAuthStateChange(()=>refresh());refresh();
})();