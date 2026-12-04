'use client';
import {useState} from 'react';

export default function InboxLogin({returnTo}:{returnTo:string}){
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function submit(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setError('');
  try{
   const response=await fetch('/api/inbox/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
   const result=await response.json() as {error?:string};
   if(!response.ok)throw new Error(result.error||'Sign-in failed.');
   window.location.assign(returnTo);
  }catch(cause){setError(cause instanceof Error?cause.message:'Sign-in failed.');}
  finally{setBusy(false);}
 }
 const founder=returnTo==='/founder';
 return <main className="inbox-denied inbox-login"><a href="/" className="inbox-brand">tivoro</a><span className="inbox-eyebrow">PRIVATE FOUNDER ACCESS</span><h1>{founder?'Founder sign in.':'Founder workspace sign in.'}</h1><p>Use your authorised Tivoro founder credentials to review applications and sales enquiries.</p><form onSubmit={submit}><label>Email<input type="email" autoComplete="username" value={email} onChange={event=>setEmail(event.target.value)} required maxLength={254}/></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={event=>setPassword(event.target.value)} required maxLength={200}/></label>{error&&<p role="alert" className="inbox-login-error">{error}</p>}<button className="inbox-primary" disabled={busy}>{busy?'Signing in…':'Sign in securely'}</button></form><p className="delivery-note">Access is limited to configured owner email addresses.</p></main>;
}
