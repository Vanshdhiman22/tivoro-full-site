import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '../../../../chatgpt-auth';
import {respond} from '../../../../../server/enquiries.mjs';
import {updateInternshipApplication} from '../../../../../server/internship-applications.mjs';
export const dynamic='force-dynamic';
export async function PATCH(request:Request,{params}:{params:Promise<{id:string}>}){return respond(async()=>updateInternshipApplication(request,env,await getChatGPTUser(),(await params).id));}
