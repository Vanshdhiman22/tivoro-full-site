import {env} from 'cloudflare:workers';
import {respond} from '../../../server/enquiries.mjs';
import {submitInternshipApplication} from '../../../server/internship-applications.mjs';
export const dynamic='force-dynamic';
export function POST(request:Request){return respond(()=>submitInternshipApplication(request,env));}
