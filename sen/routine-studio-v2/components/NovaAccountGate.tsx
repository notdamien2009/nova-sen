"use client";
import { useEffect, useState, type ReactNode } from "react";
type Account = { require: () => Promise<boolean>; key:(base:string)=>string; sync?:unknown };
let loading:Promise<Account>|null=null;
function script(src:string):Promise<void>{return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=()=>resolve();s.onerror=()=>reject(new Error('Account service unavailable'));document.head.appendChild(s);});}
function getAccount():Promise<Account>{if(!loading)loading=(async()=>{const w=window as Window&{NovaAccount?:Account;supabase?:unknown};if(!w.NovaAccount){if(!w.supabase)await script('/supabase-browser.js');await script('/account.js');}if(!w.NovaAccount?.sync)await script('/account-sync.js');if(!document.querySelector('script[src="/billing-config.js"]'))await script('/billing-config.js');if(!(w.NovaAccount as Account & {billing?:unknown})?.billing)await script('/billing.js');if(!w.NovaAccount)throw Error('Account service unavailable');return w.NovaAccount;})();return loading;}
export default function NovaAccountGate({children}:{children:ReactNode}){
 const [ready,setReady]=useState(false),[failed,setFailed]=useState(false);
 useEffect(()=>{let active=true;(async()=>{try{const a=await getAccount();if(!await a.require()||!active)return;try{const f=JSON.parse(localStorage.getItem(a.key('nova-sen:family:v2'))||'null');const p=f?.profiles?.find((x:{id:string})=>x.id===f.active);document.documentElement.dataset.novaExperience=['calm','focus'].includes(p?.experience)?p.experience:'explore';}catch{}if(!document.querySelector('link[href="/visual-studio.css"]')){const css=document.createElement('link');css.rel='stylesheet';css.href='/visual-studio.css';document.head.appendChild(css);}setReady(true);}catch{if(active)setFailed(true);}})();return()=>{active=false;};},[]);
 return ready?children:<main className="page wrap narrow"><h1>{failed?'Account service unavailable':'Checking your parent account…'}</h1><a href="/sign-in">Sign in</a></main>;
}
