import {respond} from '../../../../../server/enquiries.mjs';
import {signIn} from '../../../../../server/inbox-auth.mjs';

export const runtime='nodejs';
export async function POST(request:Request){return respond(()=>signIn(request,process.env));}
