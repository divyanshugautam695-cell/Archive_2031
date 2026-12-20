const VIDEO_KEY = "master/final.mp4";
const RELEASE_DEFAULT = "2031-01-01T00:00:00+05:30";
const json = (data, status=200, headers={}) => new Response(JSON.stringify(data), {status, headers:{"content-type":"application/json; charset=utf-8",...headers}});
const enc = new TextEncoder();
const b64url = bytes => {
  let binary="";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
};
const fromB64url = value => {
  const padded=value.replace(/-/g,"+").replace(/_/g,"/")+"===".slice((value.length+3)%4);
  const binary=atob(padded);
  return Uint8Array.from(binary,c=>c.charCodeAt(0));
};
const ids = value => (value||"").split(",").map(x=>x.trim()).filter(Boolean);
const released = env => Date.now() >= Date.parse(env.RELEASE_AT || RELEASE_DEFAULT);

async function currentUser(request, env) {
  const auth=request.headers.get("Authorization")||"";
  if (!auth.startsWith("Bearer ")) return null;
  const response=await fetch(env.SUPABASE_URL.replace(/\/$/,"")+"/auth/v1/user",{
    headers:{apikey:env.SUPABASE_ANON_KEY,Authorization:auth}
  });
  if (!response.ok) return null;
  return response.json();
}
async function approved(email, env) {
  if (!email) return false;
  const row=await env.DB.prepare("SELECT school_approved_by, organiser_approved_by FROM viewer_approvals WHERE email = ?").bind(email.toLowerCase()).first();
  return !!(row && row.school_approved_by && row.organiser_approved_by);
}
async function signTicket(payload, secret) {
  const key=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const body=b64url(enc.encode(JSON.stringify(payload)));
  const sig=new Uint8Array(await crypto.subtle.sign("HMAC",key,enc.encode(body)));
  return body+"."+b64url(sig);
}
async function verifyTicket(ticket, secret) {
  const parts=(ticket||"").split(".");
  if(parts.length!==2) return null;
  const key=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["verify"]);
  const ok=await crypto.subtle.verify("HMAC",key,fromB64url(parts[1]),enc.encode(parts[0]));
  if(!ok) return null;
  const payload=JSON.parse(new TextDecoder().decode(fromB64url(parts[0])));
  if(!payload.exp || Date.now() >= payload.exp*1000) return null;
  return payload;
}
function cors(request, env) {
  const origin=request.headers.get("Origin")||"";
  const allowed=env.SITE_ORIGIN||"https://divyanshugautam695-cell.github.io";
  return {
    "access-control-allow-origin":origin===allowed?origin:allowed,
    "access-control-allow-methods":"GET,POST,PUT,OPTIONS,HEAD",
    "access-control-allow-headers":"Authorization,Content-Type,Range",
    "access-control-expose-headers":"Content-Length,Content-Range,Accept-Ranges,ETag",
    "vary":"Origin"
  };
}
async function requireUser(request, env) {
  const user=await currentUser(request,env);
  if(!user || !user.id || !user.email) return {error:json({error:"Sign-in required."},401)};
  return {user};
}
async function requireUploader(request, env) {
  const auth=await requireUser(request,env);
  if(auth.error) return auth;
  if(!ids(env.ARCHIVE_UPLOAD_ORGANISER_IDS).includes(auth.user.id)) return {error:json({error:"Organiser upload permission required."},403)};
  return auth;
}
async function videoResponse(request, env, url) {
  const ticket=await verifyTicket(url.searchParams.get("ticket"),env.TICKET_SECRET);
  if(!ticket || !ticket.sub || !ticket.email || !released(env)) return new Response("Not available.",{status:403});
  if(!(await approved(ticket.email,env))) return new Response("Archive access has been revoked.",{status:403});
  const asset=await env.ARCHIVE_BUCKET.head(VIDEO_KEY);
  if(!asset) return new Response("The master film has not been uploaded.",{status:404});
  const range=request.headers.get("Range");
  let object, status=200, extra={};
  if(range){
    const match=/^bytes=(\d*)-(\d*)$/.exec(range);
    if(!match) return new Response("Invalid range.",{status:416});
    let start=match[1]?Number(match[1]):0;
    let end=match[2]?Number(match[2]):asset.size-1;
    if(!match[1] && match[2]) { const suffix=Number(match[2]); start=Math.max(0,asset.size-suffix); end=asset.size-1; }
    if(start<0 || end<start || start>=asset.size) return new Response("Range not satisfiable.",{status:416,headers:{"Content-Range":"bytes */"+asset.size}});
    end=Math.min(end,asset.size-1);
    object=await env.ARCHIVE_BUCKET.get(VIDEO_KEY,{range:{offset:start,length:end-start+1}});
    status=206;
    extra["content-range"]="bytes "+start+"-"+end+"/"+asset.size;
  } else object=await env.ARCHIVE_BUCKET.get(VIDEO_KEY);
  if(!object) return new Response("The master film has not been uploaded.",{status:404});
  const contentLength=status===206?Number(extra["content-range"].split("/")[0].split("-")[1])-Number(extra["content-range"].split("/")[0].split(" ")[1])+1:asset.size;
  const headers={
    ...cors(request,env),"content-type":"video/mp4","accept-ranges":"bytes",
    "content-length":String(contentLength),
    "cache-control":"private, no-store","x-content-type-options":"nosniff",
    "content-disposition":"inline; filename=ARCHIVE2031_MASTER.mp4",
    "etag":object.httpEtag||asset.httpEtag||"",...extra
  };
  if(request.method==="HEAD") return new Response(null,{status,headers});
  return new Response(object.body,{status,headers});
}
export default {
 async fetch(request,env) {
  const url=new URL(request.url);
  const headers=cors(request,env);
  if(request.method==="OPTIONS") return new Response(null,{status:204,headers});
  try {
   if(url.pathname==="/video" && (request.method==="GET"||request.method==="HEAD")) return videoResponse(request,env,url);
   if(url.pathname==="/api/archive/status" && request.method==="GET"){
    const auth=await requireUser(request,env); if(auth.error) return auth.error;
    const isApproved=await approved(auth.user.email,env);
    return json({approved:isApproved,released:released(env),releaseAt:env.RELEASE_AT||RELEASE_DEFAULT},200,headers);
   }
   if(url.pathname==="/api/archive/ticket" && request.method==="POST"){
    const auth=await requireUser(request,env); if(auth.error) return auth.error;
    if(!released(env)) return json({error:"The archive is still sealed."},403,headers);
    if(!(await approved(auth.user.email,env))) return json({error:"This account is not approved for the archive."},403,headers);
    const asset=await env.ARCHIVE_BUCKET.head(VIDEO_KEY);
    if(!asset) return json({error:"The master film has not been uploaded yet."},404,headers);
    const ticket=await signTicket({sub:auth.user.id,email:auth.user.email.toLowerCase(),exp:Math.floor(Date.now()/1000)+7200},env.TICKET_SECRET);
    return json({ticket,expiresIn:7200},200,headers);
   }
   if(url.pathname==="/api/admin/approval-status" && request.method==="GET"){
    const auth=await requireUser(request,env); if(auth.error) return auth.error;
    const isSchool=ids(env.ARCHIVE_SCHOOL_ADMIN_IDS).includes(auth.user.id);
    const isOrganiser=ids(env.ARCHIVE_STUDENT_ORGANISER_IDS).includes(auth.user.id);
    if(isSchool===isOrganiser) return json({error:"A uniquely assigned school or organiser approver account is required."},403,headers);
    const email=String(url.searchParams.get("email")||"").trim().toLowerCase();
    if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) return json({error:"Enter a valid student email address."},400,headers);
    const row=await env.DB.prepare("SELECT school_approved_by, organiser_approved_by FROM viewer_approvals WHERE email=?").bind(email).first();
    return json({schoolApproved:!!(row&&row.school_approved_by),organiserApproved:!!(row&&row.organiser_approved_by)},200,headers);
   }
   if(url.pathname==="/api/admin/approve" && request.method==="POST"){
    const auth=await requireUser(request,env); if(auth.error) return auth.error;
    const isSchool=ids(env.ARCHIVE_SCHOOL_ADMIN_IDS).includes(auth.user.id);
    const isOrganiser=ids(env.ARCHIVE_STUDENT_ORGANISER_IDS).includes(auth.user.id);
    if(isSchool===isOrganiser) return json({error:"A uniquely assigned school or organiser approver account is required."},403,headers);
    const body=await request.json();
    const email=String(body.email||"").trim().toLowerCase();
    const action=body.action==="revoke"?"revoke":"approve";
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({error:"Enter a valid student email address."},400,headers);
    if(action==="approve"){
      if(isSchool) await env.DB.prepare("INSERT INTO viewer_approvals(email,school_approved_by,updated_at) VALUES(?,?,CURRENT_TIMESTAMP) ON CONFLICT(email) DO UPDATE SET school_approved_by=excluded.school_approved_by,updated_at=CURRENT_TIMESTAMP").bind(email,auth.user.id).run();
      else await env.DB.prepare("INSERT INTO viewer_approvals(email,organiser_approved_by,updated_at) VALUES(?,?,CURRENT_TIMESTAMP) ON CONFLICT(email) DO UPDATE SET organiser_approved_by=excluded.organiser_approved_by,updated_at=CURRENT_TIMESTAMP").bind(email,auth.user.id).run();
    } else {
      if(isSchool) await env.DB.prepare("UPDATE viewer_approvals SET school_approved_by=NULL,updated_at=CURRENT_TIMESTAMP WHERE email=?").bind(email).run();
      else await env.DB.prepare("UPDATE viewer_approvals SET organiser_approved_by=NULL,updated_at=CURRENT_TIMESTAMP WHERE email=?").bind(email).run();
    }
    return json({ok:true,action,email,role:isSchool?"school":"organiser"},200,headers);
   }
   if(url.pathname==="/api/admin/upload/start" && request.method==="POST"){
    const auth=await requireUploader(request,env); if(auth.error) return auth.error;
    const upload=await env.ARCHIVE_BUCKET.createMultipartUpload(VIDEO_KEY,{httpMetadata:{contentType:"video/mp4",cacheControl:"private, no-store"}});
    return json({uploadId:upload.uploadId,key:VIDEO_KEY},200,headers);
   }
   if(url.pathname==="/api/admin/upload/part" && request.method==="PUT"){
    const auth=await requireUploader(request,env); if(auth.error) return auth.error;
    const uploadId=url.searchParams.get("uploadId"),partNumber=Number(url.searchParams.get("partNumber"));
    if(!uploadId || !Number.isInteger(partNumber) || partNumber<1 || partNumber>10000) return json({error:"Invalid multipart upload part."},400,headers);
    const part=await env.ARCHIVE_BUCKET.resumeMultipartUpload(VIDEO_KEY,uploadId).uploadPart(partNumber,request.body);
    return json({partNumber,etag:part.etag},200,headers);
   }
   if(url.pathname==="/api/admin/upload/abort" && request.method==="POST"){
    const auth=await requireUploader(request,env); if(auth.error) return auth.error;
    const body=await request.json(),uploadId=String(body.uploadId||"");
    if(!uploadId) return json({error:"Upload ID is required."},400,headers);
    await env.ARCHIVE_BUCKET.resumeMultipartUpload(VIDEO_KEY,uploadId).abort();
    return json({ok:true},200,headers);
   }
   if(url.pathname==="/api/admin/upload/complete" && request.method==="POST"){
    const auth=await requireUploader(request,env); if(auth.error) return auth.error;
    const body=await request.json(),uploadId=String(body.uploadId||""),parts=body.parts;
    if(!uploadId || !Array.isArray(parts) || !parts.length) return json({error:"Upload ID and completed parts are required."},400,headers);
    const completed=await env.ARCHIVE_BUCKET.resumeMultipartUpload(VIDEO_KEY,uploadId).complete(parts);
    const asset=await env.ARCHIVE_BUCKET.head(VIDEO_KEY);
    await env.DB.prepare("INSERT INTO master_asset(id,object_key,size_bytes,etag,updated_at) VALUES(1,?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(id) DO UPDATE SET object_key=excluded.object_key,size_bytes=excluded.size_bytes,etag=excluded.etag,updated_at=CURRENT_TIMESTAMP").bind(VIDEO_KEY,asset.size,asset.httpEtag||completed.httpEtag||"").run();
    return json({ok:true,sizeBytes:asset.size,etag:asset.httpEtag||""},200,headers);
   }
   return json({error:"Not found."},404,headers);
  } catch(error) {
   return json({error:"Archive service error.",detail:env.DEBUG==="true"?String(error):undefined},500,headers);
  }
 }
};