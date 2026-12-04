import {headers} from 'next/headers';
import {getInboxUser} from '../../server/inbox-auth.mjs';
import FounderDashboard from './FounderDashboard';
import InboxLogin from '../inbox/InboxLogin';

export const dynamic='force-dynamic';

export default async function FounderPage(){
 const request=new Request('https://tivoro.local/founder',{headers:{cookie:(await headers()).get('cookie')||''}});
 const user=await getInboxUser(request,process.env);
 if(!user)return <InboxLogin returnTo="/founder"/>;
 return <FounderDashboard displayName={user.displayName}/>;
}
