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
/* ---- Timetable packs (v0.13) ----
   A timetable step can be one pinned lesson ({lesson}) or a whole pack ({pack:{id}}). A pack step opens the NEXT unfinished lesson of that pack each day.
   Pack ids: maths english science geography history sen fun times-tables spelling.
   Lessons come from GET /api/lessons records ({id,kind,subject,year,number,title,link,pack?}); fun / times-tables / spelling records carry pack:'<id>'. */
const PACKS={maths:{label:'Maths lesson',subject:'Maths',icon:'extra-maths',category:'learning'},english:{label:'English lesson',subject:'English',icon:'extra-english',category:'food'},science:{label:'Science lesson',subject:'Science',icon:'extra-science',category:'play'},geography:{label:'Geography lesson',subject:'Geography',icon:'extra-project-work',category:'care'},history:{label:'History lesson',subject:'History',icon:'extra-reading',category:'out'},sen:{label:'SEN / My Skills lesson',subject:'Everyday skills',icon:'star',category:'calm'},fun:{label:'Fun Pack',icon:'play',category:'play'},'times-tables':{label:'Times Tables',icon:'extra-maths',category:'learning'},spelling:{label:'Spelling',icon:'extra-english',category:'food'}};
const DAYS=['mon','tue','wed','thu','fri','sat','sun'],DAY_LONG={mon:'Monday',tue:'Tuesday',wed:'Wednesday',thu:'Thursday',fri:'Friday',sat:'Saturday',sun:'Sunday'};
const SUBJECT_LOOK={Maths:['extra-maths','learning'],English:['extra-english','food'],Science:['extra-science','play'],Geography:['extra-project-work','care'],History:['extra-reading','out']};
const pad2=n=>String(n).padStart(2,'0');
const todayKey=()=>{const d=new Date();return `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;};
const ordered=list=>list.slice().sort((a,b)=>(a.year||0)-(b.year||0)||(a.number||0)-(b.number||0)||String(a.id).localeCompare(String(b.id)));
function position(rec,list){const same=rec.kind==='ks2'&&rec.year?list.filter(r=>r.year===rec.year):list;return {index:same.findIndex(r=>r.id===rec.id)+1,total:same.length};}
/** Lesson ids a learner finished BEFORE a date (default today), so today's pick stays put until tomorrow. */
function doneIds(learner,before=todayKey()){const out=new Set();try{const f=read(raw(FAMILY));const p=f?.profiles?.find(x=>x.id===(learner||activeLearner()));for(const [date,d] of Object.entries(p?.days||{}).sort(([a],[b])=>a<b?-1:1)){if(before&&date>=before)continue;for(const e of d?.events||[]){if(e?.type!=='lesson'||!e.itemId)continue;if(e.status==='finished')out.add(e.itemId);else if(e.status==='reopened')out.delete(e.itemId);}for(const x of d?.plan||[])if(x?.status==='finished'&&x.id)out.add(x.id);}}catch{}return [...out];}
/** What a lesson or pack step shows today. ctx = {records, done:[ids], skip:[ids pinned elsewhere today], levels:{Maths:3}}.
    Returns null (not a lesson step) or {record|null, index, total, pinned, packId, empty?, finished?}. "Lesson 4 of 50" = index of total. */
function resolveStep(step,ctx={}){
 const records=Array.isArray(ctx.records)?ctx.records:[],done=new Set(ctx.done||[]),skip=new Set(ctx.skip||[]),levels=ctx.levels||{};
 const pin=step?.lesson?.id;
 if(pin){const rec=records.find(r=>r.id===pin);if(!rec)return null;const pinned={record:rec,...position(rec,ordered(records.filter(r=>r.subject===rec.subject))),pinned:true,packId:''};if(ctx.keepPinned)return pinned;const rp=Object.keys(PACKS).find(x=>PACKS[x].subject===rec.subject);return rp?resolveStep({pack:{id:rp}},ctx):pinned;}
 const pid=step?.pack?.id,p=PACKS[pid];if(!p)return null;
 const list=ordered(records.filter(r=>p.subject?r.subject===p.subject:r.pack===pid));
 if(!list.length)return {record:null,index:0,total:0,pinned:false,packId:pid,empty:true};
 const lvl=Number(levels[p.subject]);let start=lvl?list.findIndex(r=>r.year>=lvl):0;if(start<0)start=0;
 const rec=list.slice(start).concat(list.slice(0,start)).find(r=>!done.has(r.id)&&!skip.has(r.id));
 if(!rec)return {record:null,index:list.length,total:list.length,pinned:false,packId:pid,finished:true};
 return {record:rec,...position(rec,list),pinned:false,packId:pid};
}
function packStep(pid,minutes){const p=PACKS[pid];return {id:`pack:${pid}`,label:p.label,icon:p.icon,minutes:Number.isInteger(minutes)&&minutes>=0?minutes:20,category:p.category,pack:{id:pid,label:p.label}};}
function lessonStepFor(r,minutes){const look=SUBJECT_LOOK[r.subject]||['star','calm'];const sen=r.kind==='sen';const ref={id:r.id,kind:sen?'sen':'lesson',title:r.title,subject:r.subject};if(sen)ref.tier=(r.tiers&&r.tiers[0])||'explore';return {id:`lesson:${ref.kind}:${r.id}`,label:displayName(r.title)||r.title,icon:look[0],minutes:Number.isInteger(minutes)&&minutes>=0?minutes:(sen?15:20),category:look[1],lesson:ref};}
/** Add a lesson or a whole pack to one learner's timetable day. Safe to call from any page (Parent Hub "Add to timetable").
    addToTimetable(learnerId, 'mon'..'sun', {lessonId} | {packId} [, minutes, at:'HH:MM', title, subject, kind]) -> Promise<{ok, duplicate?, queued?, step}>
    Writes straight into the learner's Studio week (nova routine-studio state). If the learner has not opened the Studio yet it is queued and applied on first open, after the SEN Connect / old routine upgrade, so nothing is overwritten. */
async function addToTimetable(learnerId,day,spec={}){
 if(!user?.id)throw Error('No verified parent session');
 const learner=learnerId||activeLearner();if(!learner)throw Error('Choose a learner first');
 if(!DAYS.includes(day))throw Error('Day must be mon to sun');
 let step;
 if(spec.packId){if(!PACKS[spec.packId])throw Error('Unknown pack');step=packStep(spec.packId,spec.minutes);}
 else if(spec.lessonId){let rec=spec.title&&spec.subject?{id:spec.lessonId,kind:spec.kind==='sen'?'sen':'ks2',title:spec.title,subject:spec.subject,tiers:spec.tier?[spec.tier]:[]}:null;
  if(!rec){const res=await fetch('/api/lessons',{cache:'no-store'});if(!res.ok)throw Error('Lessons could not load');rec=(await res.json()).lessons?.find(x=>x.id===spec.lessonId);if(!rec)throw Error('Lesson not found');}
  step=lessonStepFor(rec,spec.minutes);}
 else throw Error('Give a lessonId or a packId');
 if(/^([01]\d|2[0-3]):[0-5]\d$/.test(spec.at||''))step.at=spec.at;
 const k=lkey(LEARNER_BASES[0],learner);let s=read(k);
 const now=new Date().toISOString();
 if(!s||!s.collection||!Array.isArray(s.collection.routines)){
  const r={templateId:'custom',title:'My day',steps:[],updatedAt:now};
  s={version:1,lastMode:'parent',theme:'default',routine:s?.routine||r,collection:{active:'initial',profiles:['Family'],routines:[{id:'initial',profile:'Family',routine:s?.routine||r}],custom:[],...(s?.collection||{})}};
 }
 const w=s.collection;
 if(!w.week||typeof w.week!=='object'){w.pendingAdds=(Array.isArray(w.pendingAdds)?w.pendingAdds:[]).filter(x=>x?.step?.id!==step.id||x.day!==day);w.pendingAdds.push({day,step});localStorage.setItem(k,JSON.stringify(s));try{window.NovaAccount.sync?.mark();}catch{}return {ok:true,queued:true,step};}
 const r=w.week[day]||{templateId:'custom',title:DAY_LONG[day],steps:[],updatedAt:now};
 if(r.steps.some(x=>x.id===step.id))return {ok:true,duplicate:true,step};
 if(r.steps.length>=40)throw Error('This day is full');
 r.steps=[...r.steps,step];r.updatedAt=now;w.week[day]=r;
 if(w.weekDay===day)s.routine=r;
 localStorage.setItem(k,JSON.stringify(s));try{window.NovaAccount.sync?.mark();}catch{}
 return {ok:true,step};
}

﻿/* ---- Parent Hub "Plan familiar transitions" -> Golden Steps week grid (v0.14) ----
   The Parent Hub planner (profile.routineRules + profile.days[date].routines) is gone from the UI. migratePlanner() COPIES it into the learner's Studio week once:
   rules become tiles in the matching slot (daily -> every day, weekdays -> Mon-Fri); one-off routines on today or later go to that weekday. The originals are never changed or deleted.
   Done at most once per learner (collection.plannerMigrated) and only after the learner has a Studio week, so the first-open upgrade is never skipped. */
const PL_SLOTS=[['morning','Morning','Morning'],['leaving','Leaving for school','Morning'],['arrive','Arrive at school','School day'],['lesson-1','Lesson 1','School day'],['break','Break','School day'],['lesson-2','Lesson 2','School day'],['lunch','Lunch','School day'],['lesson-3','Lesson 3','School day'],['going-home','Going home','School day'],['after-school','After school','Afternoon'],['dinner','Dinner','Evening'],['bedtime','Bedtime','Bedtime']].map(([id,title,part])=>({id,title,part}));
const LEGACY_SLOT_ROW={id:'existing-plan',title:'Existing plan',part:'My plan'};
const MOMENT_SLOT={morning:'morning','before-1':'arrive',break:'break','before-2':'lesson-2',lunch:'lunch','before-3':'lesson-3','before-4':'lesson-3','before-5':'lesson-3',afternoon:'after-school',evening:'bedtime'};
const WEEKDAY_OF={0:'sun',1:'mon',2:'tue',3:'wed',4:'thu',5:'fri',6:'sat'};
const plClean=s=>{const {blockId,block,blockAt,...rest}=s;return rest;};
function plFlatten(blocks){const out=[];for(const b of blocks)b.steps.forEach((s,i)=>{const c={...s,blockId:b.id,block:b.title};if(i===0&&b.start)c.blockAt=b.start;out.push(c);});return out;}
function migratePlanner(learnerId){
 if(!user?.id)throw Error('No verified parent session');
 const learner=learnerId||activeLearner();if(!learner)return {ok:false,reason:'no learner'};
 const k=lkey(LEARNER_BASES[0],learner);const s=read(k);const w=s?.collection;
 if(!w||typeof w!=='object')return {ok:true,skipped:true,pending:true};
 if(w.plannerMigrated)return {ok:true,skipped:true,already:true};
 if(!w.week||typeof w.week!=='object')return {ok:true,skipped:true,pending:true};
 const fam=read(raw(FAMILY));const prof=fam?.profiles?.find(p=>p.id===learner);
 const today=todayKey();const items=[];
 const dailyDays=DAYS,weekdayDays=['mon','tue','wed','thu','fri'];
 const snapshots=new Map();
 for(const [date,d] of Object.entries(prof?.days||{}).sort(([a],[b])=>a<b?-1:1))for(const r of d?.routines||[])if(r&&r.id)snapshots.set(r.id,r);
 for(const rule of Array.isArray(prof?.routineRules)?prof.routineRules:[]){
  if(!rule||!rule.id||!MOMENT_SLOT[rule.moment])continue;
  const snap=snapshots.get(rule.id);const saved=(w.routines||[]).find(x=>String(x.id)===String(rule.routineId))?.routine;
  const steps=Array.isArray(snap?.steps)?snap.steps:Array.isArray(saved?.steps)?saved.steps.concat(Array.isArray(rule.arcadeGames)&&rule.arcadeGames.length?[{id:'choose-a-game',label:'Choose a game',minutes:0,icon:'game',category:'play',arcadeGames:rule.arcadeGames}]:[]):null;
  if(!steps||!steps.length)continue;
  items.push({key:rule.id,title:snap?.title||saved?.title||'Routine',steps,moment:rule.moment,time:rule.time||'',days:rule.repeat==='weekdays'?weekdayDays:dailyDays});
 }
 for(const [date,d] of Object.entries(prof?.days||{}))if(date>=today)for(const r of d?.routines||[]){
  if(!r||!r.id||String(r.id).startsWith('legacy-')||items.some(x=>x.key===r.id)||!MOMENT_SLOT[r.moment]||!Array.isArray(r.steps)||!r.steps.length)continue;
  const wd=WEEKDAY_OF[new Date(date+'T12:00:00').getDay()];if(!wd)continue;
  items.push({key:r.id,title:r.title||'Routine',steps:r.steps,moment:r.moment,time:r.time||'',days:[wd]});
 }
 const hasFlat=DAYS.some(d=>{const r=w.week[d];return r&&!r.blocks&&Array.isArray(r.steps)&&r.steps.length;});
 let slots=Array.isArray(w.slots)&&w.slots.length?w.slots:(hasFlat?[LEGACY_SLOT_ROW,...PL_SLOTS]:PL_SLOTS);
 const slotIds=new Set(slots.map(x=>x.id));let tiles=0;const touched=new Set();
 const dayOf=d=>{let r=w.week[d];if(!r){r={templateId:'custom',title:DAY_LONG[d],steps:[],updatedAt:new Date().toISOString()};}
  if(!r.blocks){r.blocks=slots.map(x=>({id:x.id,title:x.title,...(x.time?{start:x.time}:{}),steps:x.id===LEGACY_SLOT_ROW.id?(r.steps||[]).map(plClean):[]}));}
  else for(const x of slots)if(!r.blocks.some(b=>b.id===x.id))r.blocks.push({id:x.id,title:x.title,steps:[]});
  r.blocks=slots.map(x=>r.blocks.find(b=>b.id===x.id)).filter(Boolean);w.week[d]=r;return r;};
 for(const it of items){
  const target=slotIds.has(MOMENT_SLOT[it.moment])?MOMENT_SLOT[it.moment]:slots[slots.length-1].id;
  for(const d of it.days){const r=dayOf(d);const blk=r.blocks.find(b=>b.id===target);const used=new Set(r.blocks.flatMap(b=>b.steps.map(x=>x.id)));
   if(blk.steps.some(x=>x.group?.id==='pl-'+it.key))continue;
   const group={id:'pl-'+it.key,title:String(it.title).slice(0,60)};
   it.steps.forEach((st,i)=>{let base=String(st.id).replace(/~\d+$/,''),id=base,n=2;while(used.has(id))id=`${base}~${n++}`;used.add(id);
    const c={...plClean(st),id,group};if(i===0&&/^([01]\d|2[0-3]):[0-5]\d$/.test(it.time||''))c.at=it.time;blk.steps.push(c);});
   touched.add(d);tiles++;}
 }
 for(const d of DAYS)if(w.week[d]&&w.week[d].blocks){w.week[d].steps=plFlatten(w.week[d].blocks);w.week[d].updatedAt=new Date().toISOString();}
 w.slots=slots;w.plannerMigrated=true;
 if(w.weekDay&&w.week[w.weekDay])s.routine=w.week[w.weekDay];
 localStorage.setItem(k,JSON.stringify(s));try{window.NovaAccount.sync?.mark();}catch{}
 return {ok:true,migrated:tiles,days:[...touched]};
}
/* Child-facing display name: SEN learners may work below their age, so a child never sees year groups, key stages or "x of 50" totals.
   'NOVA Times Tables Y3 Y4 · Pack 1 of 2' -> 'Times Tables · Pack 1'; 'Year 3 · Lesson 1' -> 'Lesson 1'. Ordering logic never uses this text. */
function displayName(text){let s=String(text==null?'':text);
 s=s.replace(/^\s*NOVA[\s:-]+/i,'')
  .replace(/\b(Pack|Lesson|Set|Word|Level|Unit|Part)(\s+\d+)\s+of\s+\d+/gi,'$1$2')
  .replace(/\bKS\s?[1-4]\b/gi,'')
  .replace(/\bYears?\s*\d{1,2}(?:\s*(?:and|&|to|[-\u2013/])\s*(?:Years?\s*)?\d{1,2})*\b/gi,'')
  .replace(/\bY\d{1,2}(?:\s*(?:and|&|to|[-\u2013/])?\s*Y?\d{1,2})*\b/g,'')
  .replace(/\(\s*\)|\[\s*\]/g,'')
  .replace(/\s{2,}/g,' ')
  .replace(/(?:\s*[\u00b7\u2022|]\s*){2,}/g,' \u00b7 ')
  .replace(/^[\s\u00b7\u2022|:\-\u2013]+|[\s\u00b7\u2022|:\-\u2013]+$/g,'');
 return s.trim();}
const routines={
  PACKS,
  migratePlanner,
  plannerMigrated(id){const w=routines.state(id)?.collection;return !!w?.plannerMigrated;},
  resolve:resolveStep,
  doneIds,
  addToTimetable,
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
window.NovaAccount={displayName,client,ready,require:requireAccount,key,callback,safeNext,signInUrl,get user(){return user},get recovery(){return recovery},snapshot,validate,restore,legacy,routines};
})();