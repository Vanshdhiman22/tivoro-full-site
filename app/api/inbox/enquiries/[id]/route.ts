import {getInboxUser} from '../../../../../server/inbox-auth.mjs';
import {respond,updateEnquiry} from '../../../../../server/enquiries.mjs';
export const dynamic='force-dynamic';
export async function PATCH(request:Request,{params}:{params:Promise<{id:string}>}){return respond(async()=>updateEnquiry(request,process.env,await getInboxUser(request,process.env),(await params).id));}
