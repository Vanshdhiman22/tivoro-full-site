import {getInboxUser} from '../../../../server/inbox-auth.mjs';
import {listEnquiries,respond} from '../../../../server/enquiries.mjs';
export const dynamic='force-dynamic';
export async function GET(request:Request){return respond(async()=>listEnquiries(request,process.env,await getInboxUser(request,process.env)));}
