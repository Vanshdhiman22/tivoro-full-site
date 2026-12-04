import {authorizeOwner,database,json,rateLimit,readBody,RequestError,sameOrigin,verifyToken} from './enquiries.mjs';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const modes=['remote','onsite','either'];
const focuses=['product-development','product-design','ai-tools'];
const encoder=new TextEncoder();
const maxResumeBytes=1_000_000;
const maxFormBytes=1_100_000;
function clean(value){return typeof value==='string'?value.trim():'';}
async function readApplicationBody(request){
 const contentType=request.headers.get('content-type')||'';
 if(contentType.toLowerCase().startsWith('application/json'))return {data:await readBody(request),resume:null};
 if(!contentType.toLowerCase().startsWith('multipart/form-data;'))throw new RequestError(415,'Please use the application form to send your application.');
 if(Number(request.headers.get('content-length'))>maxFormBytes)throw new RequestError(413,'Your application is too large. Resume PDFs must be 1 MB or smaller.');
 const reader=request.body?.getReader();if(!reader)throw new RequestError(400,'The application form is empty.');
 const chunks=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>maxFormBytes){await reader.cancel();throw new RequestError(413,'Your application is too large. Resume PDFs must be 1 MB or smaller.');}chunks.push(value);}
 const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
 const headers=new Headers(request.headers);headers.delete('content-length');headers.delete('transfer-encoding');
 let form;try{form=await new Request(request.url,{method:'POST',headers,body:bytes}).formData();}catch{throw new RequestError(400,'The application form could not be read. Please try again.');}
 const data={};for(const [key,value] of form.entries())if(typeof value==='string')data[key]=value;
 const selected=form.get('resume');
 if(selected===null||selected instanceof File&&selected.name==='')return {data,resume:null};
 if(!(selected instanceof File))throw new RequestError(422,'Choose a PDF resume.',{resume:'Choose a PDF resume.'});
 if(selected.size===0||selected.size>maxResumeBytes)throw new RequestError(422,'Choose a PDF no larger than 1 MB.',{resume:'Choose a PDF no larger than 1 MB.'});
 if(!selected.name.toLowerCase().endsWith('.pdf')||selected.type&&selected.type!=='application/pdf')throw new RequestError(422,'Upload your resume as a PDF.',{resume:'Upload your resume as a PDF.'});
 const resumeData=new Uint8Array(await selected.arrayBuffer());
 if(!new TextDecoder().decode(resumeData.subarray(0,1024)).includes('%PDF-'))throw new RequestError(422,'This file does not appear to be a valid PDF.',{resume:'Choose a valid PDF file.'});
 const filename=selected.name.normalize('NFKC').replace(/[^a-zA-Z0-9._-]/g,'_').replace(/^\.+/,'resume').slice(0,120)||'resume.pdf';
 return {data,resume:{filename,mimeType:'application/pdf',size:resumeData.byteLength,bytes:resumeData}};
}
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
 if(clean(data.website)||clean(data.fax_number))throw new RequestError(400,'We could not accept this form. Please try again.');
 return application;
}
function reference(id){return 'TVI-'+id.slice(0,8).toUpperCase();}
export async function submitInternshipApplication(request,env){
 sameOrigin(request,env);
 const {data,resume}=await readApplicationBody(request),nonce=await verifyToken(request,env,data.token),application=validateApplication(data),db=database(env);
 const resumeDigest=resume?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',resume.bytes)),value=>value.toString(16).padStart(2,'0')).join(''):'';
 const hash=await fingerprint('internship|'+JSON.stringify(application)+'|'+resumeDigest+'|'+(resume?.filename||''),env);
 let existing=await db.prepare('SELECT id,payload_hash FROM internship_applications WHERE submission_id = ?').bind(application.submission_id).first();
 if(existing){if(existing.payload_hash!==hash)throw new RequestError(409,'This application was already sent with different details. Please reload and try again.');return json({saved:true,reference:reference(existing.id)});}
 await rateLimit(request,env,nonce);
 const id=crypto.randomUUID(),createdAt=new Date().toISOString();
 const inserted=await db.prepare('INSERT INTO internship_applications (id,submission_id,name,email,phone,college,education,work_mode,focus,portfolio,note,consent_at,status,created_at,payload_hash,resume_filename,resume_mime_type,resume_size,resume_data) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(submission_id) DO NOTHING')
  .bind(id,application.submission_id,application.name,application.email,application.phone,application.college,application.education,application.work_mode,application.focus,application.portfolio,application.note,createdAt,'new',createdAt,hash,resume?.filename??null,resume?.mimeType??null,resume?.size??null,resume?.bytes??null).run();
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
 const result=await database(env).prepare('SELECT id,name,email,phone,college,education,work_mode,focus,portfolio,note,status,created_at,resume_filename,resume_size FROM internship_applications'+where+' ORDER BY created_at DESC,id DESC LIMIT 26 OFFSET ?').bind(...values,page*25).all();
 const stats=await database(env).prepare('SELECT status,count(*) AS count FROM internship_applications GROUP BY status').all();
 return json({items:result.results.slice(0,25),hasMore:result.results.length>25,page,counts:Object.fromEntries(stats.results.map(row=>[row.status,row.count]))});
}
export async function getInternshipResume(env,user,id){
 authorizeOwner(env,user);
 if(!uuid.test(id))throw new RequestError(404,'Resume not found.');
 const row=await database(env).prepare('SELECT resume_filename,resume_data FROM internship_applications WHERE id = ?').bind(id).first();
 if(!row?.resume_data||!row.resume_filename)throw new RequestError(404,'Resume not found.');
 const data=row.resume_data instanceof Uint8Array?row.resume_data:new Uint8Array(row.resume_data);
 return new Response(data,{headers:{'Content-Type':'application/pdf','Content-Disposition':`attachment; filename="${row.resume_filename}"`,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}
export async function updateInternshipApplication(request,env,user,id){
 authorizeOwner(env,user);sameOrigin(request,env);
 if(!uuid.test(id))throw new RequestError(404,'Application not found.');
 const data=await readBody(request);if(!['new','reviewed','archived'].includes(data.status))throw new RequestError(422,'Choose a valid application status.');
 const result=await database(env).prepare('UPDATE internship_applications SET status = ? WHERE id = ?').bind(data.status,id).run();
 if(!result.meta?.changes)throw new RequestError(404,'Application not found.');
 return json({updated:true});
}
