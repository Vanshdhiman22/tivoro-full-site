import {getInboxUser} from '../../../../../../server/inbox-auth.mjs';
import {respond} from '../../../../../../server/enquiries.mjs';
import {getInternshipResume} from '../../../../../../server/internship-applications.mjs';

export const dynamic='force-dynamic';

export async function GET(request:Request,{params}:{params:Promise<{id:string}>}){
 return respond(async()=>getInternshipResume(process.env,await getInboxUser(request,process.env),(await params).id));
}
