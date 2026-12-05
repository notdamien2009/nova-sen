import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../public/account.js',import.meta.url),'utf8');
const FAM='nova-sen:family:v2',STUDIO='routine-studio:v1:state',BOARD='nova:classroom-board:v1';
function browser(id='p1',storage=new Map(),loc={pathname:'/studio',search:'',hash:''}){
 const redirects=[];const session=id?{user:{id,email:'parent@example.invalid'}}:null;
 const ctx={window:{addEventListener(){},supabase:{createClient:()=>({auth:{onAuthStateChange(){},getSession:async()=>({data:{session}}),getUser:async()=>({data:{user:session?.user}})}})}},
  location:{origin:'https://example.invalid',replace:p=>redirects.push(p),...loc},document:{body:{replaceChildren(){}}},
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)},TextEncoder,Date,JSON,Object};
 vm.runInNewContext(source,ctx);return {A:ctx.window.NovaAccount,storage,redirects};
}
const fam=(ids,active=ids[0])=>({version:2,active,profiles:ids.map(id=>({id,name:id}))});
const studio=(title,week)=>({version:1,routine:{title,steps:[]},lastMode:'parent',theme:'default',collection:week?{week}:{}});
async function seeded(){
 const storage=new Map();const b=browser('p1',storage);await b.A.ready;
 storage.set(`${FAM}:parent:p1`,JSON.stringify(fam(['sam','maya'])));
 storage.set(`${STUDIO}:parent:p1`,JSON.stringify(studio('Shared routine')));
 storage.set(`${BOARD}:parent:p1`,JSON.stringify({version:1,plans:['shared']}));
 return {...b,storage};
}

test('routine keys are per learner, the family key stays parent-level',async()=>{
 const {A}=await seeded();
 A.routines.setActive('sam');
 assert.equal(A.key(STUDIO),`${STUDIO}:parent:p1:learner:sam`);
 assert.equal(A.key(BOARD),`${BOARD}:parent:p1:learner:sam`);
 assert.equal(A.key(FAM),`${FAM}:parent:p1`);
 A.routines.setActive('maya');
 assert.equal(A.key(STUDIO),`${STUDIO}:parent:p1:learner:maya`);
 assert.equal(A.routines.storageKey('sam'),`${STUDIO}:parent:p1:learner:sam`);
});
test('active learner falls back to the family workspace when no pointer is stored',async()=>{
 const {A,storage}=await seeded();
 assert.equal(A.key(STUDIO),`${STUDIO}:parent:p1:learner:sam`);
 assert.equal(storage.get('nova-sen:active-learner:parent:p1'),'sam');
});
test('migration copies the shared routines to EVERY learner, once, and keeps the original',async()=>{
 const {A,storage}=await seeded();
 assert.equal(A.routines.migrate(['sam','maya']),true);
 for(const l of ['sam','maya']){
  assert.equal(JSON.parse(storage.get(`${STUDIO}:parent:p1:learner:${l}`)).routine.title,'Shared routine');
  assert.deepEqual(JSON.parse(storage.get(`${BOARD}:parent:p1:learner:${l}`)).plans,['shared']);
 }
 assert.equal(JSON.parse(storage.get(`${STUDIO}:parent:p1`)).routine.title,'Shared routine'); // legacy copy kept
 assert.equal(A.routines.migrate(['sam','maya']),false); // flagged: runs once
});
test('migration never overwrites a learner who already has routines, and later learners start empty',async()=>{
 const {A,storage}=await seeded();
 storage.set(`${STUDIO}:parent:p1:learner:maya`,JSON.stringify(studio('Maya own')));
 A.routines.migrate(['sam','maya']);
 assert.equal(JSON.parse(storage.get(`${STUDIO}:parent:p1:learner:maya`)).routine.title,'Maya own');
 A.routines.setActive('leo');
 assert.equal(A.routines.state('leo'),null);
 assert.equal(storage.has(`${STUDIO}:parent:p1:learner:leo`),false);
});
test('learners keep separate routines after editing one',async()=>{
 const {A,storage}=await seeded();A.routines.migrate(['sam','maya']);
 storage.set(A.routines.storageKey('sam'),JSON.stringify(studio('Sam routine')));
 assert.equal(A.routines.state('sam').routine.title,'Sam routine');
 assert.equal(A.routines.state('maya').routine.title,'Shared routine');
});
test('removing a learner clears only their routines',async()=>{
 const {A,storage}=await seeded();A.routines.migrate(['sam','maya']);
 A.routines.clear('maya');
 assert.equal(A.routines.state('maya'),null);
 assert.ok(A.routines.state('sam'));
 assert.ok(storage.get(`${STUDIO}:parent:p1`));
});
test('week API: hasWeek and week(day) read the learner week',async()=>{
 const {A,storage}=await seeded();
 assert.equal(A.routines.hasWeek('sam'),false);
 storage.set(A.routines.storageKey('sam'),JSON.stringify(studio('x',{mon:{title:'Monday',steps:[{id:'wake',label:'Wake up',minutes:5}]}})));
 assert.equal(A.routines.hasWeek('sam'),true);
 assert.equal(A.routines.week('mon','sam').steps[0].id,'wake');
 assert.equal(A.routines.week('tue','sam'),null);
 assert.equal(A.routines.hasWeek('maya'),false);
});
test('cloud snapshot carries every learner and restores per learner; an old copy applies to every learner',async()=>{
 const {A,storage}=await seeded();A.routines.migrate(['sam','maya']);
 storage.set(A.routines.storageKey('sam'),JSON.stringify(studio('Sam routine')));
 const snap=A.snapshot();
 assert.equal(snap[FAM].active,'sam');
 assert.equal(snap['nova:learner-routines:v1'].sam[STUDIO].routine.title,'Sam routine');
 assert.equal(snap['nova:learner-routines:v1'].maya[STUDIO].routine.title,'Shared routine');
 const other=browser('p1',new Map());await other.A.ready;
 other.A.validate(JSON.parse(JSON.stringify(snap)));
 other.A.restore(JSON.parse(JSON.stringify(snap)));
 assert.equal(other.A.routines.state('sam').routine.title,'Sam routine');
 assert.equal(other.A.routines.state('maya').routine.title,'Shared routine');
 // old-format cloud copy (no per-learner map)
 const old=browser('p1',new Map());await old.A.ready;
 old.A.restore({[FAM]:fam(['a','b']),[STUDIO]:studio('Old shared')});
 assert.equal(old.A.routines.state('a').routine.title,'Old shared');
 assert.equal(old.A.routines.state('b').routine.title,'Old shared');
 assert.equal(JSON.parse(old.storage.get(`${STUDIO}:parent:p1`)).routine.title,'Old shared'); // legacy kept
});
test('invalid per-learner backups are rejected',async()=>{
 const {A}=await seeded();
 assert.throws(()=>A.validate({'nova:learner-routines:v1':'nope'}));
});

/* Return URL through sign-in and /who */
test('safeNext keeps same-site paths with their query and rejects everything else',async()=>{
 const {A}=browser('p1');
 assert.equal(A.safeNext('/learning?lesson=maths-y3-l001&tier=build'),'/learning?lesson=maths-y3-l001&tier=build');
 assert.equal(A.safeNext('/learning?lesson=SEN-COM-001#x'),'/learning?lesson=SEN-COM-001#x');
 for(const bad of ['//evil.example/x','https://evil.example','/\\evil','javascript:alert(1)','/who','/sign-in?next=/x','/','','/a\nb'])assert.equal(A.safeNext(bad),'',bad);
});
test('an unauthenticated deep link goes to sign-in with the full return URL',async()=>{
 const b=browser(null,new Map(),{pathname:'/learning',search:'?lesson=maths-y3-l001',hash:''});
 assert.equal(await b.A.require(),false);
 assert.deepEqual(b.redirects,['/sign-in?next='+encodeURIComponent('/learning?lesson=maths-y3-l001')]);
});
test('sign-in page forwards the return URL to /who and the gate keeps it',()=>{
 const page=readFileSync(new URL('../public/account-page.js',import.meta.url),'utf8');
 assert.match(page,/location\.replace\(whoUrl\(\)\)/);
 assert.match(page,/'\/who\?next='\+encodeURIComponent\(n\)/);
 assert.doesNotMatch(page,/location\.replace\('\/who'\)/);
 assert.match(readFileSync(new URL('../public/account-gate.js',import.meta.url),'utf8'),/sign-in\?next=/);
});
test('app.js carries the full return URL through the learner picker',()=>{
 const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 assert.match(app,/whoNext=\(current===location\.pathname&&location\.search\)\?current\+location\.search:current/);
 const m=app.match(/function nextRoute\(\)\{[^\n]*\}/)[0];
 const ctx=vm.createContext({URLSearchParams,whoNext:'',location:{search:''},routeNames:{'/learning':1,'/my-day':1,'/who':1}});
 vm.runInContext(m,ctx);
 const next=(whoNext,search='')=>{ctx.whoNext=whoNext;ctx.location.search=search;return vm.runInContext('nextRoute()',ctx);};
 assert.equal(next('/learning?lesson=maths-y3-l001'),'/learning?lesson=maths-y3-l001');
 assert.equal(next('','?next='+encodeURIComponent('/learning?lesson=SEN-COM-001&tier=apply')),'/learning?lesson=SEN-COM-001&tier=apply');
 assert.equal(next('//evil.example'),'/my-day');
 assert.equal(next('/unknown?x=1'),'/my-day');
 assert.equal(next('/who'),'/my-day');
});