(()=>{
const c=window.ARCHIVE_CONFIG||{},$=id=>document.getElementById(id),api=(c.ARCHIVE_API_URL||"").replace(/\/$/,"");
if(!window.supabase||!c.SUPABASE_URL||!c.SUPABASE_ANON_KEY){$("login-message").textContent="Supabase sign-in configuration is missing.";return;}
const sb=window.supabase.createClient(c.SUPABASE_URL,c.SUPABASE_ANON_KEY);
const CHUNK=16*1024*1024;
const message=$("upload-message");
async function request(path,session,options={}){
 const headers={Authorization:"Bearer "+session.access_token,...(options.headers||{})};
 const response=await fetch(api+path,{...options,headers});
 const data=await response.json().catch(()=>({error:"Unexpected server response."}));
 if(!response.ok)throw new Error(data.error||"Request failed ("+response.status+").");
 return data;
}
async function refresh(){
 const {data:{session}}=await sb.auth.getSession();
 $("login-panel").classList.toggle("hidden",!!session);
 $("upload-panel").classList.toggle("hidden",!session);
}
$("login-form").addEventListener("submit",async e=>{
 e.preventDefault();$("login-message").textContent="Sending sign-in link…";
 const {error}=await sb.auth.signInWithOtp({email:$("email").value.trim(),options:{emailRedirectTo:location.href}});
 $("login-message").textContent=error?error.message:"Check your email for the secure sign-in link.";
});
$("signout").addEventListener("click",async()=>{await sb.auth.signOut();refresh();});
$("upload-form").addEventListener("submit",async e=>{
 e.preventDefault();
 const file=$("master-file").files[0];
 if(!file){message.textContent="Choose the final MP4 first.";return;}
 if(!file.name.toLowerCase().endsWith(".mp4")||(file.type&&file.type!=="video/mp4")){message.textContent="Please choose an MP4 video file.";return;}
 if(!api){message.textContent="The secure upload service has not been deployed or configured yet.";return;}
 const {data:{session}}=await sb.auth.getSession();
 if(!session){message.textContent="Please sign in again.";return;}
 $("upload-button").disabled=true;$("upload-progress").value=0;
 let uploadId=null;
 try{
  message.textContent="Checking organiser permission…";
  const start=await request("/api/admin/upload/start",session,{method:"POST"});
  uploadId=start.uploadId;
  const parts=[],count=Math.ceil(file.size/CHUNK);
  for(let i=0;i<count;i++){
   const partNumber=i+1,chunk=file.slice(i*CHUNK,Math.min(file.size,(i+1)*CHUNK));
   message.textContent="Uploading part "+partNumber+" of "+count+"…";
   const result=await request("/api/admin/upload/part?uploadId="+encodeURIComponent(uploadId)+"&partNumber="+partNumber,session,{method:"PUT",headers:{"Content-Type":"application/octet-stream"},body:chunk});
   parts.push({partNumber:result.partNumber,etag:result.etag});
   $("upload-progress").value=Math.round((partNumber/count)*95);
  }
  message.textContent="Verifying and completing the master upload…";
  const done=await request("/api/admin/upload/complete",session,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({uploadId,parts})});
  $("upload-progress").value=100;
  message.textContent="Upload complete. Stored privately ("+(done.sizeBytes/1024/1024).toFixed(1)+" MB). The film remains sealed until its release date.";
 }catch(err){
  if(uploadId){try{await request("/api/admin/upload/abort",session,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({uploadId})});}catch(_){}}
  message.textContent=err.message||"Upload failed. Please try again or ask the archive administrator.";
 }finally{$("upload-button").disabled=false;}
});
sb.auth.onAuthStateChange(()=>refresh());refresh();
})();