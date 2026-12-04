import {headers} from 'next/headers';
import {getInboxUser} from '../../server/inbox-auth.mjs';
import Inbox from './Inbox';
import InboxLogin from './InboxLogin';
export const dynamic='force-dynamic';
export default async function InboxPage(){
 const request=new Request('https://tivoro.local/inbox',{headers:{cookie:(await headers()).get('cookie')||''}});
 const user=await getInboxUser(request,process.env);
 if(!user)return <InboxLogin returnTo="/inbox"/>;
 return <Inbox displayName={user.displayName}/>;
}
