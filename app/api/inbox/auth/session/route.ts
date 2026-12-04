import {getInboxUser} from '../../../../../server/inbox-auth.mjs';
import {json} from '../../../../../server/enquiries.mjs';

export const runtime='nodejs';
export async function GET(request:Request){
 const user=await getInboxUser(request,process.env);
 return json(user?{signedIn:true,email:user.email}:{signedIn:false},user?200:401);
}
