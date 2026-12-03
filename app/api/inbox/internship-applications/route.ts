import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '../../../chatgpt-auth';
import {respond} from '../../../../server/enquiries.mjs';
import {listInternshipApplications} from '../../../../server/internship-applications.mjs';
export const dynamic='force-dynamic';
export async function GET(request:Request){return respond(async()=>listInternshipApplications(request,env,await getChatGPTUser()));}
