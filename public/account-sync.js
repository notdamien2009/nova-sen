/* Opt-in, conflict-aware cloud sync. A local change is durable before network sync. */
(()=>{'use strict';const A=window.NovaAccount;
if(!A||A.sync)return;
const stable=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(stable).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}';
const metaKey=()=>A.key('nova:cloud-sync:v1');
const read=()=>{try{return JSON.parse(localStorage.getItem(metaKey())||'null')||{enabled:false,revision:0,dirty:false};}catch{return {enabled:false,revision:0,dirty:false}}};
const store=m=>localStorage.setItem(metaKey(),JSON.stringify(m));
const status=(message,error=false)=>{window.dispatchEvent(new CustomEvent('nova-sync-status',{detail:{message,error}}));const el=document.getElementById('nova-sync-status');if(el)el.textContent=message;};
let queue=Promise.resolve(), timer=null, writing=false, lastKnown=null;
const serial=fn=>{const p=queue.then(fn,fn);queue=p.catch(()=>{});return p;};
async function remote(){const r=await A.client.from('family_workspace').select('snapshot,revision,updated_at').eq('user_id',A.user.id).maybeSingle();if(r.error)throw r.error;return r.data;}
async function put(snapshot,revision){A.validate(snapshot);const value={snapshot,revision:revision+1,updated_at:new Date().toISOString()};const t=A.client.from('family_workspace');const r=revision===0?await t.insert({user_id:A.user.id,...value}).select('revision').single():await t.update(value).eq('user_id',A.user.id).eq('revision',revision).select('revision').maybeSingle();if(r.error||!r.data){if(r.error?.code!=='23505'&&r.error)throw r.error;throw Error('Cloud copy changed. Open Parent account to choose which version to keep.');}return r.data.revision;}
async function refresh(){if(!A.user||!read().enabled)return;return serial(async()=>{let m=read();if(!m.enabled)return;let row=await remote(), local=A.validate(A.snapshot());const rev=row?.revision||0;
 if(row&&stable(row.snapshot)===stable(local)){lastKnown=stable(local);store({...m,revision:rev,dirty:false,conflict:false});status('Cloud synced');return;}
 if(m.dirty||m.conflict){if(rev!==m.revision||m.conflict){store({...m,conflict:true});status('Cloud conflict — open Parent account',true);return;}await flushInternal();return;}
 if(row){A.restore(row.snapshot);lastKnown=stable(row.snapshot);store({...m,revision:rev,dirty:false,conflict:false});status('Cloud synced');}else if(m.revision>0){store({...m,conflict:true});status('Cloud copy removed — open Parent account',true);}else if(Object.keys(local).length){store({...m,revision:0,dirty:true});await flushInternal();}else{store({...m,revision:0});status('Cloud sync enabled');}
 });}
async function flushInternal(){const m=read();if(!m.enabled||!m.dirty||m.conflict)return;const local=A.validate(A.snapshot());if(!Object.keys(local).length)return;writing=true;try{const rev=await put(local,m.revision);lastKnown=stable(local);const changed=stable(A.snapshot())!==lastKnown;store({...read(),revision:rev,dirty:changed,conflict:false});status(changed?'Changes waiting to sync':'Cloud synced');if(changed)schedule();}catch(e){if(/Cloud copy changed/.test(e.message)){store({...read(),conflict:true});}status(e.message||'Cloud sync unavailable — local changes kept',true);}finally{writing=false;}}
function flush(){return serial(flushInternal);}
function schedule(){if(timer)clearTimeout(timer);timer=setTimeout(()=>{timer=null;flush().catch(e=>status(e.message,true));},300);}
function mark(){if(!A.user)return;try{let m=read();if(!m.enabled)return;if(!m.dirty&&!m.conflict&&lastKnown===stable(A.snapshot()))return;store({...m,dirty:true});status(m.conflict?'Cloud conflict — open Parent account':'Saved locally · syncing');if(!m.conflict&&!writing)schedule();}catch(e){status('Cloud sync unavailable — local changes kept',true);}}
async function enable(){return serial(async()=>{let row=await remote(),local=A.validate(A.snapshot());if(row&&Object.keys(local).length&&stable(local)!==stable(row.snapshot)){store({enabled:true,revision:row.revision,dirty:true,conflict:true});status('Choose the cloud or device copy in Parent account',true);return;}if(row){A.restore(row.snapshot);lastKnown=stable(row.snapshot);store({enabled:true,revision:row.revision,dirty:false});status('Cloud synced');}else{store({enabled:true,revision:0,dirty:Object.keys(local).length>0});await flushInternal();}});}
async function choose(which){return serial(async()=>{const row=await remote();if(which==='cloud'){if(!row)throw Error('No cloud copy exists');A.restore(row.snapshot);lastKnown=stable(row.snapshot);store({enabled:true,revision:row.revision,dirty:false,conflict:false});status('Cloud copy restored');}else{const local=A.validate(A.snapshot());if(!Object.keys(local).length)throw Error('No device data to save');const rev=await put(local,row?.revision||0);lastKnown=stable(local);store({enabled:true,revision:rev,dirty:false,conflict:false});status('Device copy saved to cloud');}});}
function disable(){if(timer)clearTimeout(timer);store({...read(),enabled:false});status('Cloud sync off · saved locally');}
window.addEventListener('online',()=>flush().catch(()=>{}));
window.addEventListener('pagehide',()=>{if(A.user&&read().dirty)flush().catch(()=>{});});
A.sync={read,refresh,mark,flush,enable,choose,disable,remote};
})();
