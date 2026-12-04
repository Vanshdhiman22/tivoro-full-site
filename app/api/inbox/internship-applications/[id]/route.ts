import {getInboxUser} from '../../../../../server/inbox-auth.mjs';
import {respond} from '../../../../../server/enquiries.mjs';
import {updateInternshipApplication} from '../../../../../server/internship-applications.mjs';
export const dynamic='force-dynamic';
export async function PATCH(request:Request,{params}:{params:Promise<{id:string}>}){return respond(async()=>updateInternshipApplication(request,process.env,await getInboxUser(request,process.env),(await params).id));}
