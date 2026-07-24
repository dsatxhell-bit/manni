'use client';
import {useEffect} from 'react';
import {usePathname,useSearchParams} from 'next/navigation';

function id(key:string){let v=localStorage.getItem(key);if(!v){v=crypto.randomUUID();localStorage.setItem(key,v)}return v}
export function track(event_name:string,metadata:Record<string,unknown>={},element?:{text?:string;href?:string}){
  const payload={anonymous_id:id('manifest_anon_id'),session_id:id('manifest_session_id'),event_name,path:location.pathname+location.search,referrer:document.referrer||undefined,element_text:element?.text,element_href:element?.href,metadata};
  const data=JSON.stringify(payload);
  if(navigator.sendBeacon) navigator.sendBeacon('/api/analytics',new Blob([data],{type:'application/json'}));
  else fetch('/api/analytics',{method:'POST',headers:{'content-type':'application/json'},body:data,keepalive:true}).catch(()=>{});
}
export function AnalyticsTracker(){
  const pathname=usePathname(),search=useSearchParams();
  useEffect(()=>{track('page_view',{title:document.title})},[pathname,search]);
  useEffect(()=>{
    const handler=(e:MouseEvent)=>{const el=(e.target as HTMLElement).closest('a,button') as HTMLAnchorElement|HTMLButtonElement|null;if(!el)return;const text=(el.textContent||'').trim().slice(0,300);const href=el instanceof HTMLAnchorElement?el.href:undefined;track('click',{}, {text,href})};
    document.addEventListener('click',handler,{capture:true});return()=>document.removeEventListener('click',handler,{capture:true} as any)
  },[]);
  return null;
}
