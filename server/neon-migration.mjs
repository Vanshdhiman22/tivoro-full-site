import {authorizeOwner,database,json,RequestError,sameOrigin} from './enquiries.mjs';

export async function migrateLegacyData(request,env,user){
 authorizeOwner(env,user);sameOrigin(request,env);
 if(!env.DB)throw new RequestError(503,'The previous database is not attached for migration.');
 if(!(env.TIVORO_DATABASE_URL||env.DATABASE_URL||env.POSTGRES_URL))throw new RequestError(503,'Configure the Tivoro Neon connection before copying the existing data.');
 const target=database(env),source=env.DB;
 const [enquiryRows,limitRows,columns]=await Promise.all([
  source.prepare('SELECT id,submission_id,name,business,email,service,message,status,created_at,updated_at,updated_by,payload_hash,notification_state,notification_error FROM enquiries').all(),
  source.prepare('SELECT key,attempts,expires_at FROM enquiry_limits WHERE expires_at > ?').bind(Date.now()).all(),
  source.prepare('PRAGMA table_info(internship_applications)').all()
 ]);
 const hasConsent=columns.results.some(column=>column.name==='consent_at');
 const consentColumn=hasConsent?'consent_at':"'' AS consent_at";
 const applications=await source.prepare(`SELECT id,submission_id,name,email,phone,college,education,work_mode,focus,portfolio,note,status,created_at,payload_hash,${consentColumn} FROM internship_applications`).all();
 let enquiriesCopied=0,applicationsCopied=0,limitsCopied=0;
 for(const row of enquiryRows.results){
  const result=await target.prepare('INSERT INTO enquiries (id,submission_id,name,business,email,service,message,status,created_at,updated_at,updated_by,payload_hash,notification_state,notification_error) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT (submission_id) DO NOTHING')
   .bind(row.id,row.submission_id,row.name,row.business,row.email,row.service,row.message,row.status,row.created_at,row.updated_at,row.updated_by,row.payload_hash,row.notification_state,row.notification_error).run();
  enquiriesCopied+=result.meta.changes;
 }
 for(const row of applications.results){
  const result=await target.prepare('INSERT INTO internship_applications (id,submission_id,name,email,phone,college,education,work_mode,focus,portfolio,note,consent_at,status,created_at,payload_hash,resume_filename,resume_mime_type,resume_size,resume_data) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT (submission_id) DO NOTHING')
   .bind(row.id,row.submission_id,row.name,row.email,row.phone,row.college,row.education,row.work_mode,row.focus,row.portfolio,row.note,row.consent_at||'',row.status,row.created_at,row.payload_hash,null,null,null,null).run();
  applicationsCopied+=result.meta.changes;
 }
 for(const row of limitRows.results){
  const result=await target.prepare('INSERT INTO enquiry_limits (key,attempts,expires_at) VALUES (?,?,?) ON CONFLICT (key) DO UPDATE SET attempts=GREATEST(enquiry_limits.attempts,EXCLUDED.attempts),expires_at=GREATEST(enquiry_limits.expires_at,EXCLUDED.expires_at)')
   .bind(row.key,row.attempts,row.expires_at).run();
  limitsCopied+=result.meta.changes;
 }
 const details={enquiries:enquiryRows.results.length,enquiriesInserted:enquiriesCopied,applications:applications.results.length,applicationsInserted:applicationsCopied,activeRateLimits:limitRows.results.length};
 await target.prepare('INSERT INTO tivoro_migrations (key,completed_at,details) VALUES (?,?,?) ON CONFLICT (key) DO UPDATE SET completed_at=EXCLUDED.completed_at,details=EXCLUDED.details')
  .bind('cloudflare-d1-to-neon',new Date().toISOString(),JSON.stringify(details)).run();
 return json({migrated:true,...details,rateLimitsCopied:limitsCopied});
}
