/* Browser-only authentication. Public key, not a service-role secret. */
(()=>{'use strict';if(window.NovaAccount)return;
const URL='https://tkbhjbpiiierhjhjfjdd.supabase.co', KEY='sb_publishable_O16OX_55Ran6205HJOhw5w_5QAuwih3';
/* Storage layout (see README-v0.13-PER-LEARNER-ROUTINES.md).
   Parent-level key:   <base>:parent:<parentId>
   Per-learner key:    <base>:parent:<parentId>:learner:<learnerId>   (only for LEARNER_BASES)
   KEYS[1] and KEYS[2] stay in the list so older cloud copies and backups still validate; KEYS[3] carries every learner's routines. */
const FAMILY='nova-sen:family:v2', LEARNER_BASES=['routine-studio:v1:state','nova:classroom-board:v1'], LR='nova:learner-routines:v1';
const KEYS=[FAMILY,...LEARNER_BASES,LR];
const sdk=window.supabase;
const client=sdk?.createClient(URL,KEY,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'nova-golden-steps-auth'}});
let user=null, recovery=false, locked=false;
const callback=location.origin+'/sign-in';
/* Return URL kept through sign-in and /who: same-site path only, query and hash included (e.g. /learning?lesson=maths-y3-l001). */
function safeNext(n){n=String(n||'');if(n.length>600||n[0]!=='/'||n[1]==='/'||/[\\\u0000-\u001f]/.test(n))return '';const p=n.split(/[?#]/)[0];return ['/','/sign-in','/account','/login','/who'].includes(p)?'':n;}
function signInUrl(){const n=safeNext(location.pathname+location.search+location.hash);return n?'/sign-in?next='+encodeURIComponent(n):'/sign-in';}
if(client)client.auth.onAuthStateChange((event,session)=>{if(event==='PASSWORD_RECOVERY')recovery=true;if(locked&&(event==='SIGNED_OUT'||(session?.user?.id&&session.user.id!==user?.id))){document.body?.replaceChildren();location.replace('/sign-in');}});
const ready=(async()=>{if(!client)throw Error('Account service could not load. Check your connection and reload.');const {data,error}=await client.auth.getSession();if(error)throw error;if(!data.session)return null;const result=await client.auth.getUser();if(result.error)throw result.error;user=result.data.user;return user;})();
// Prevent unhandled rejection while waiting for the caller to display the error.
ready.catch(()=>{});
const raw=base=>{if(!user?.id)throw Error('No verified parent session');return `${base}:parent:${user.id}`;};
const lkey=(base,learner)=>`${raw(base)}:learner:${learner}`;
const pointer=()=>raw('nova-sen:active-learner');
const read=k=>{const v=localStorage.getItem(k);return v===null?null:JSON.parse(v);};
/* The active learner id. Kept in a tiny pointer key so every page (My Day, Studio, Today Board) agrees without parsing the whole family workspace. */
function activeLearner(){try{if(!user?.id)return '';let l=localStorage.getItem(pointer());if(l)return l;const f=read(raw(FAMILY));l=f&&Array.isArray(f.profiles)&&f.profiles.some(p=>p.id===f.active)?f.active:'';if(l)localStorage.setItem(pointer(),l);return l;}catch{return '';}}
function key(base){const k=raw(base);if(LEARNER_BASES.includes(base)){const l=activeLearner();if(l)return `${k}:learner:${l}`;}return k;}
async function requireAccount({allowExpired=false}={}){try{const u=await ready;if(u&&!recovery){locked=true;if(!allowExpired&&window.GS_BILLING_ENFORCED===true&&!window.NovaAccount.billing){location.replace('/account?billing=unavailable');return false;}if(!allowExpired&&window.NovaAccount.billing){try{if(!await window.NovaAccount.billing.guard())return false;}catch(e){if(window.GS_BILLING_ENFORCED===true){location.replace('/account?billing=unavailable');return false;}console.warn('Trial service unavailable in preview');}}try{await window.NovaAccount.sync?.refresh();}catch(e){console.warn('Cloud unavailable; local copy retained',e.message);}try{migrate();}catch(e){console.warn('Routine migration skipped',e.message);}return true;}}catch{}location.replace(signInUrl());return false;}
function snapshot(){
 const data={};const fam=read(key(FAMILY));if(fam!==null)data[FAMILY]=fam;
 const map={};
 if(fam&&Array.isArray(fam.profiles))for(const p of fam.profiles){const o={};for(const b of LEARNER_BASES){const v=read(lkey(b,p.id));if(v!==null)o[b]=v;}if(Object.keys(o).length)map[p.id]=o;}
 if(Object.keys(map).length)data[LR]=map;
 else for(const b of LEARNER_BASES){const v=read(raw(b));if(v!==null)data[b]=v;}
 return data;
}
function validate(data){if(!data||Array.isArray(data)||typeof data!=='object'||Object.keys(data).some(k=>!KEYS.includes(k)))throw Error('Invalid backup');const f=data[KEYS[0]],s=data[KEYS[1]],b=data[KEYS[2]],m=data[LR];if(f&&(f.version!==2||!Array.isArray(f.profiles)||!f.profiles.some(p=>p.id===f.active)))throw Error('Invalid family workspace');if(s&&(s.version!==1||!Array.isArray(s.routine?.steps)))throw Error('Invalid routine workspace');if(b&&typeof b!=='object')throw Error('Invalid classroom board');if(m){if(typeof m!=='object'||Array.isArray(m))throw Error('Invalid learner routines');for(const v of Object.values(m)){if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!LEARNER_BASES.includes(k)))throw Error('Invalid learner routines');const vs=v[LEARNER_BASES[0]];if(vs&&(vs.version!==1||!Array.isArray(vs.routine?.steps)))throw Error('Invalid routine workspace');}}if(new TextEncoder().encode(JSON.stringify(data)).length>4500000)throw Error('Backup exceeds 4.5 MB. Remove large custom photos before saving.');return data;}
function restore(data){
 validate(data);
 const fam=data[FAMILY]??null, learners=(fam||read(raw(FAMILY)))?.profiles?.map(p=>p.id)||[];
 const writes=[[raw(FAMILY),fam]];
 // Old-style top-level routine keys are kept as the legacy copy, never removed.
 for(const b of LEARNER_BASES)if(Object.hasOwn(data,b))writes.push([raw(b),data[b]]);
 // Every learner gets what the copy says; an old copy with no per-learner map is applied to every learner (same rule as the one-off migration).
 for(const l of learners)for(const b of LEARNER_BASES){const v=data[LR]?(data[LR][l]?.[b]??null):(data[b]??null);writes.push([lkey(b,l),v]);}
 const old=writes.map(([k])=>[k,localStorage.getItem(k)]);
 try{for(const [k,v] of writes){if(v===null||v===undefined)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));}if(fam)localStorage.setItem(pointer(),fam.active);if(fam&&(data[LR]||LEARNER_BASES.some(b=>Object.hasOwn(data,b))))localStorage.setItem(raw('nova:routines-migrated:v1'),'restored');}
 catch(e){for(const [k,v] of old){try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v);}catch{}}throw e;}
}
function legacy(){const data={};for(const k of KEYS.slice(0,3)){const v=localStorage.getItem(k);if(v!==null)data[k]=JSON.parse(v);}return data;}
/* One-off migration: the single shared routine workspace is COPIED to every existing learner. The parent-level copy is never deleted. */
function migrate(ids){
 if(!user?.id)return false;const flag=raw('nova:routines-migrated:v1');if(localStorage.getItem(flag))return false;
 let learners=Array.isArray(ids)&&ids.length?ids:null;
 if(!learners){const f=read(raw(FAMILY));learners=Array.isArray(f?.profiles)?f.profiles.map(p=>p.id):[];}
 if(!learners.length)return false;
 for(const b of LEARNER_BASES){const v=localStorage.getItem(raw(b));if(v===null)continue;for(const l of learners)if(localStorage.getItem(lkey(b,l))===null)localStorage.setItem(lkey(b,l),v);}
 localStorage.setItem(flag,new Date().toISOString());
 try{window.NovaAccount.sync?.mark();}catch{}
 return true;
}
const routines={
 /** Tell every page which learner is active. Called by the workspace whenever the active learner changes. */
 setActive(id){if(!user?.id||!id)return;localStorage.setItem(pointer(),String(id));},
 /** Copy the shared legacy routines to each learner once (safe to call repeatedly). */
 migrate,
 /** Forget one learner's routines (used when a learner is removed). The legacy copy is untouched. */
 clear(id){if(!user?.id||!id)return;for(const b of LEARNER_BASES)localStorage.removeItem(lkey(b,id));},
 /** Storage key for a learner's routine workspace (defaults to the active learner). */
 storageKey(id){if(!user?.id)throw Error('No verified parent session');return id?lkey(LEARNER_BASES[0],id):key(LEARNER_BASES[0]);},
 /** The Studio workspace for a learner, parsed (or null). */
 state(id){try{return read(routines.storageKey(id));}catch{return null;}},
 /** The routine planned for a weekday ('mon'..'sun', default today) for a learner, or null. */
 hasWeek(id){const s=routines.state(id);const w=s?.collection?.week;return !!(w&&typeof w==='object');},
 week(day,id){const s=routines.state(id);const d=day||['sun','mon','tue','wed','thu','fri','sat'][new Date().getDay()];return s?.collection?.week?.[d]??null;}
};
// Studio, Print and Today Board read their learner once at load, so reload them when another tab switches learner.
window.addEventListener?.('storage',e=>{try{if(user?.id&&e.key===pointer()&&e.newValue!==e.oldValue&&/^\/(studio|print|today-board)(\/|$)/.test(location.pathname||''))location.reload();}catch{}});
window.NovaAccount={client,ready,require:requireAccount,key,callback,safeNext,signInUrl,get user(){return user},get recovery(){return recovery},snapshot,validate,restore,legacy,routines};
})();