import {headers} from 'next/headers';
import {getInboxUser} from '../../../server/inbox-auth.mjs';
import InternshipInbox from './InternshipInbox';
import InboxLogin from '../InboxLogin';
export const dynamic='force-dynamic';
export default async function InternshipInboxPage(){
 const request=new Request('https://tivoro.local/inbox/internships',{headers:{cookie:(await headers()).get('cookie')||''}});
 const user=await getInboxUser(request,process.env);
 if(!user)return <InboxLogin returnTo="/inbox/internships"/>;
 return <InternshipInbox displayName={user.displayName}/>;
}
