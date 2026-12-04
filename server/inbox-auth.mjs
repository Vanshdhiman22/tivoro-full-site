import {authorizeOwner,json,rateLimit,readBody,RequestError,sameOrigin} from './enquiries.mjs';

const cookieName='tivoro-inbox-session';
const encoder=new TextEncoder();
const decoder=new TextDecoder();
const sessionLifetime=8*60*60*1000;

function b64url(bytes){return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');}
function unb64url(value){const normalized=value.replaceAll('-','+').replaceAll('_','/');return Uint8Array.from(atob(normalized),character=>character.charCodeAt(0));}
async function signingKey(env){
 if(!env.ENQUIRY_TOKEN_SECRET)throw new RequestError(503,'Inbox sign-in is not configured.');
 return crypto.subtle.importKey('raw',encoder.encode(env.ENQUIRY_TOKEN_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
}
function requestCookie(request){
 return (request.headers.get('cookie')||'').split(';').map(part=>part.trim()).find(part=>part.startsWith(cookieName+'='))?.slice(cookieName.length+1)||'';
}
function cookie(value,maxAge,secure=true){
 return `${cookieName}=${value}; Path=/; HttpOnly${secure?'; Secure':''}; SameSite=Strict; Max-Age=${maxAge}`;
}
async function equalSecret(left,right){
 const [a,b]=await Promise.all([crypto.subtle.digest('SHA-256',encoder.encode(left)),crypto.subtle.digest('SHA-256',encoder.encode(right))]);
 const av=new Uint8Array(a),bv=new Uint8Array(b);let difference=0;
 for(let index=0;index<av.length;index++)difference|=av[index]^bv[index];
 return difference===0;
}
export async function signIn(request,env){
 sameOrigin(request,env);
 const data=await readBody(request),email=typeof data.email==='string'?data.email.trim().toLowerCase():'',password=typeof data.password==='string'?data.password:'';
 await rateLimit(request,env,crypto.randomUUID());
 const allowlist=(env.ADMIN_EMAILS||'').split(',').map(value=>value.trim().toLowerCase()).filter(Boolean);
 const configuredPassword=env.INBOX_ADMIN_PASSWORD||'';
 if(!email||!password||password.length>200||!configuredPassword||!allowlist.includes(email)||!await equalSecret(password,configuredPassword))throw new RequestError(401,'Email or password is incorrect.');
 const expires=Date.now()+sessionLifetime,payload=b64url(encoder.encode(JSON.stringify({email,expires})));
 const signature=b64url(new Uint8Array(await crypto.subtle.sign('HMAC',await signingKey(env),encoder.encode(payload))));
 return json({signedIn:true,email},200,{'Set-Cookie':cookie(payload+'.'+signature,sessionLifetime/1000,new URL(request.url).protocol==='https:')});
}
export async function getInboxUser(request,env){
 const [payload,signature,...extra]=requestCookie(request).split('.');
 if(!payload||!signature||extra.length)return null;
 try{
  const valid=await crypto.subtle.verify('HMAC',await signingKey(env),unb64url(signature),encoder.encode(payload));
  if(!valid)return null;
  const session=JSON.parse(decoder.decode(unb64url(payload)));
  if(typeof session.email!=='string'||!Number.isFinite(session.expires)||session.expires<Date.now())return null;
  const user={userId:session.email,email:session.email,displayName:session.email,fullName:null};
  authorizeOwner(env,user);
  return user;
 }catch{return null;}
}
export async function signOut(request,env){
 return new Response(null,{status:303,headers:{Location:'/inbox', 'Set-Cookie':cookie('',0,new URL(request.url).protocol==='https:'),'Cache-Control':'no-store'}});
}
