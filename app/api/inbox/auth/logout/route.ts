import {signOut} from '../../../../../server/inbox-auth.mjs';

export const runtime='nodejs';
export async function GET(request:Request){return signOut(request,process.env);}
