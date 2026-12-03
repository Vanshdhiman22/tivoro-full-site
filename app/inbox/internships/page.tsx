import {env} from 'cloudflare:workers';
import {chatGPTSignOutPath,requireChatGPTUser} from '../../chatgpt-auth';
import {authorizeOwner} from '../../../server/enquiries.mjs';
import InternshipInbox from './InternshipInbox';
export const dynamic='force-dynamic';
export default async function InternshipInboxPage(){
 const user=await requireChatGPTUser('/inbox/internships');
 try{authorizeOwner(env,user);}catch{return <main className="inbox-denied"><a href="/inbox" className="inbox-brand">tivoro</a><h1>This inbox is private.</h1><p>Sign in with the Site owner account to review internship applications.</p><a href={chatGPTSignOutPath('/inbox/internships')} target="_top">Switch account →</a></main>;}
 return <InternshipInbox displayName={user.displayName}/>;
}
