import {getInboxUser} from '../../../../server/inbox-auth.mjs';
import {respond} from '../../../../server/enquiries.mjs';
import {listInternshipApplications} from '../../../../server/internship-applications.mjs';
export const dynamic='force-dynamic';
export async function GET(request:Request){return respond(async()=>listInternshipApplications(request,process.env,await getInboxUser(request,process.env)));}
