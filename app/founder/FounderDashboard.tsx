'use client';
import {useCallback,useEffect,useState} from 'react';

type Queue={new:number;contacted?:number;reviewed?:number;archived:number};
type Summary={sales:Queue;internships:Queue;updatedAt:string};

function Metric({label,value,accent=false}:{label:string;value:number;accent?:boolean}){
 return <div className={'founder-metric'+(accent?' is-accent':'')}><strong>{value}</strong><span>{label}</span></div>;
}

export default function FounderDashboard({displayName}:{displayName:string}){
 const [summary,setSummary]=useState<Summary|null>(null),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 const load=useCallback(async()=>{
  setLoading(true);setError('');
  try{
   const response=await fetch('/api/inbox/summary',{cache:'no-store'});
   const result=await response.json() as Summary&{error?:string};
   if(!response.ok)throw new Error(result.error||'The founder overview could not be loaded.');
   setSummary(result);
  }catch(cause){setError(cause instanceof Error?cause.message:'The founder overview could not be loaded.');}
  finally{setLoading(false);}
 },[]);
 useEffect(()=>{void load();},[load]);

 const totalSales=summary?Object.values(summary.sales).reduce((sum,value)=>sum+value,0):0;
 const totalInternships=summary?Object.values(summary.internships).reduce((sum,value)=>sum+value,0):0;
 return <main className="inbox-app founder-app">
  <header className="inbox-top"><a href="/" aria-label="Tivoro home"><img src="/assets/tivoro-wordmark-vector.svg" width="140" height="35" alt="Tivoro"/></a><div><span>Private founder workspace</span><a href="/api/inbox/auth/logout">Sign out ↗</a></div></header>
  <section className="inbox-intro founder-intro"><div><span className="inbox-eyebrow">FOUNDER WORKSPACE</span><h1>Good to see you, <em>{displayName.split('@')[0]}.</em></h1></div><p>Your applications and sales enquiries, together in one place. Review each submission and update its status from the dedicated inbox.</p></section>
  {error&&<div className="inbox-error" role="alert">{error} <button onClick={()=>void load()}>Try again</button></div>}
  <section className="founder-queues" aria-label="Business activity" aria-busy={loading}>
   <article className="founder-queue">
    <div className="founder-queue-top"><div><span className="inbox-eyebrow">TALENT</span><h2>Internship applications</h2><p>Review candidate details, portfolios and resumes.</p></div><span className="founder-total">{loading?'—':totalInternships}</span></div>
    <div className="founder-metrics"><Metric label="New to review" value={summary?.internships.new??0} accent/><Metric label="Reviewed" value={summary?.internships.reviewed??0}/><Metric label="Archived" value={summary?.internships.archived??0}/></div>
    <a className="inbox-primary" href="/inbox/internships">Review applications <span aria-hidden="true">↗</span></a>
   </article>
   <article className="founder-queue">
    <div className="founder-queue-top"><div><span className="inbox-eyebrow">NEW BUSINESS</span><h2>Sales enquiries</h2><p>Respond to prospective clients and track follow-up.</p></div><span className="founder-total">{loading?'—':totalSales}</span></div>
    <div className="founder-metrics"><Metric label="New to contact" value={summary?.sales.new??0} accent/><Metric label="Contacted" value={summary?.sales.contacted??0}/><Metric label="Archived" value={summary?.sales.archived??0}/></div>
    <a className="inbox-primary" href="/inbox">Review sales enquiries <span aria-hidden="true">↗</span></a>
   </article>
  </section>
  <footer className="inbox-footer"><span>© 2026 Tivoro · Private workspace</span><button className="founder-refresh" onClick={()=>void load()} disabled={loading}>{loading?'Refreshing…':'Refresh overview'}</button></footer>
 </main>;
}
