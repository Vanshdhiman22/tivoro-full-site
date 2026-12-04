import {authorizeOwner,database,json} from './enquiries.mjs';

function counts(rows,statuses){
 const result=Object.fromEntries(statuses.map(status=>[status,0]));
 for(const row of rows)if(statuses.includes(row.status))result[row.status]=Number(row.count)||0;
 return result;
}

export async function getFounderSummary(env,user){
 authorizeOwner(env,user);
 const db=database(env);
 const [enquiries,applications]=await Promise.all([
  db.prepare('SELECT status,count(*) AS count FROM enquiries GROUP BY status').all(),
  db.prepare('SELECT status,count(*) AS count FROM internship_applications GROUP BY status').all()
 ]);
 const sales=counts(enquiries.results,['new','contacted','archived']);
 const internships=counts(applications.results,['new','reviewed','archived']);
 return json({sales,internships,updatedAt:new Date().toISOString()});
}
