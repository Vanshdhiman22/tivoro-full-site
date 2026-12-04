import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '../../../../../chatgpt-auth';
import {respond} from '../../../../../../server/enquiries.mjs';
import {getInternshipResume} from '../../../../../../server/internship-applications.mjs';

export const dynamic='force-dynamic';

export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
 return respond(async()=>getInternshipResume(env,await getChatGPTUser(),(await params).id));
}
