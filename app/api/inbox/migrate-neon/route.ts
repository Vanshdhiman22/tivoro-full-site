import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '../../../chatgpt-auth';
import {respond} from '../../../../server/enquiries.mjs';
import {migrateLegacyData} from '../../../../server/neon-migration.mjs';

export const dynamic='force-dynamic';

export async function POST(request:Request){
 return respond(async()=>migrateLegacyData(request,env,await getChatGPTUser()));
}
