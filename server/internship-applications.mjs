import {authorizeOwner,database,json,rateLimit,readBody,RequestError,sameOrigin,verifyToken} from './enquiries.mjs';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const modes=['remote','onsite','either'];
const focuses=['product-development','product-design','ai-tools'];
const encoder=new TextEncoder();
function clean(value){return typeof value==='string'?value.trim():'';}
async function fingerprint(value,env){
 const key=await crypto.subtle.importKey('raw',encoder.encode(env.ENQUIRY_TOKEN_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const digest=new Uint8Array(await crypto.subtle.sign('HMAC',key,encoder.encode(value)));
 return btoa(String.fromCharCode(...digest)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
}
export function validateApplication(data){
 const application={
  name:clean(data.name),email:clean(data.email).toLowerCase(),phone:clean(data.phone),college:clean(data.college),
  education:clean(data.education),work_mode:clean(data.workMode),focus:clean(data.focus),portfolio:clean(data.portfolio),note:clean(data.note),
  submission_id:clean(data.submissionId)
 };
 const fields={};
 if(application.name.length<2||application.name.length>100||/[\r\n\u0000-\u001f]/.test(application.name))fields.name='Enter your name (2 to 100 characters).';
 if(application.email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(application.email))fields.email='Enter a valid email address.';
 if(application.phone.length>30||!/^[+0-9().\-\s]{7,30}$/.test(application.phone))fields.phone='Enter a valid phone or WhatsApp number.';
 if(application.college.length<2||application.college.length>160||/[\u0000-\u001f]/.test(application.college))fields.college='Enter your college or institution.';
 if(application.education.length<2||application.education.length>100)fields.education='Add your course and current year.';
 if(!modes.includes(application.work_mode))fields.workMode='Choose remote, on-site, or either.';
 if(!focuses.includes(application.focus))fields.focus='Choose an internship focus.';
 if(application.portfolio.length>500||(/[\u0000-\u0020]/.test(application.portfolio)&&application.portfolio)|| (application.portfolio&&!/^https:\/\//i.test(application.portfolio)))fields.portfolio='Use a secure https link to your work (or leave blank).';
 if(application.note.length<20||application.note.length>2000||application.note.includes('\u0000'))fields.note='Write 20 to 2,000 characters about what you would like to build.';
 if(data.consent!=='on')fields.consent='Please agree to the application data use notice.';
 if(Object.keys(fields).length)throw new RequestError(422,'Please check the highlighted fields.',fields);
 if(!uuid.test(application.submission_id))throw new RequestError(400,'Please reload the form and try again.');
 if(clean(data.website))throw new RequestError(400,'We could not accept this form. Please try again.');
 return application;
}
function reference(id){return 'TVI-'+id.slice(0,8).toUpperCase();}
export async function submitInternshipApplication(request,env){
 sameOrigin(request,env);
 const data=await readBody(request),nonce=await verifyToken(request,env,data.token),application=validateApplication(data),db=database(env);
 const hash=await fingerprint('internship|'+JSON.stringify(application),env);
 let existing=await db.prepare('SELECT id,payload_hash FROM internship_applications WHERE submission_id = ?').bind(application.submission_id).first();
 if(existing){if(existing.payload_hash!==hash)throw new RequestError(409,'This application was already sent with different details. Please reload and try again.');return json({saved:true,reference:reference(existing.id)});}
 await rateLimit(request,env,nonce);
 const id=crypto.randomUUID(),createdAt=new Date().toISOString();
 const inserted=await db.prepare('INSERT INTO internship_applications (id,submission_id,name,email,phone,college,education,work_mode,focus,portfolio,note,consent_at,status,created_at,payload_hash) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(submission_id) DO NOTHING')
  .bind(id,application.submission_id,application.name,application.email,application.phone,application.college,application.education,application.work_mode,application.focus,application.portfolio,application.note,createdAt,'new',createdAt,hash).run();
 if(!inserted.meta?.changes){
  existing=await db.prepare('SELECT id,payload_hash FROM internship_applications WHERE submission_id = ?').bind(application.submission_id).first();
  if(!existing||existing.payload_hash!==hash)throw new RequestError(409,'This application was already sent with different details. Please reload and try again.');
  return json({saved:true,reference:reference(existing.id)});
 }
 return json({saved:true,reference:reference(id)},201);
}
export async function listInternshipApplications(request,env,user){
 authorizeOwner(env,user);
 const url=new URL(request.url),status=url.searchParams.get('status')||'all';
 if(!['all','new','reviewed','archived'].includes(status))throw new RequestError(400,'Choose a valid application status.');
 const page=Math.max(0,Math.min(1000,Number.parseInt(url.searchParams.get('page')||'0',10)||0));
 const search=(url.searchParams.get('q')||'').trim().slice(0,100),conditions=[],values=[];
 if(status!=='all'){conditions.push('status = ?');values.push(status);}
 if(search){conditions.push('(name LIKE ? ESCAPE \'\\\' OR email LIKE ? ESCAPE \'\\\' OR college LIKE ? ESCAPE \'\\\')');const term='%'+search.replace(/[\\%_]/g,'\\$&')+'%';values.push(term,term,term);}
 const where=conditions.length?' WHERE '+conditions.join(' AND '):'';
 const result=await database(env).prepare('SELECT id,name,email,phone,college,education,work_mode,focus,portfolio,note,status,created_at FROM internship_applications'+where+' ORDER BY created_at DESC,id DESC LIMIT 26 OFFSET ?').bind(...values,page*25).all();
 const stats=await database(env).prepare('SELECT status,count(*) AS count FROM internship_applications GROUP BY status').all();
 return json({items:result.results.slice(0,25),hasMore:result.results.length>25,page,counts:Object.fromEntries(stats.results.map(row=>[row.status,row.count]))});
}
export async function updateInternshipApplication(request,env,user,id){
 authorizeOwner(env,user);sameOrigin(request,env);
 if(!uuid.test(id))throw new RequestError(404,'Application not found.');
 const data=await readBody(request);if(!['new','reviewed','archived'].includes(data.status))throw new RequestError(422,'Choose a valid application status.');
 const result=await database(env).prepare('UPDATE internship_applications SET status = ? WHERE id = ?').bind(data.status,id).run();
 if(!result.meta?.changes)throw new RequestError(404,'Application not found.');
 return json({updated:true});
}
