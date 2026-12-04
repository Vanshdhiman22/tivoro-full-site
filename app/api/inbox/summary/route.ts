import {getInboxUser} from '../../../../server/inbox-auth.mjs';
import {respond} from '../../../../server/enquiries.mjs';
import {getFounderSummary} from '../../../../server/founder-summary.mjs';

export const dynamic='force-dynamic';
export async function GET(request:Request){
 return respond(async()=>getFounderSummary(process.env,await getInboxUser(request,process.env)));
}
