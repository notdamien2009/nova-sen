import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
const pageSrc=readFileSync(new URL('../public/account-page.js',import.meta.url),'utf8');
const appSrc=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const stub=()=>{const store={};return new Proxy(function(){},{get:(t,k)=>k in store?store[k]:k==='then'?undefined:k==='parentElement'?stub():k==='dataset'?{}:stub(),set:(t,k,v)=>{store[k]=v;return true;},apply:()=>stub()});};
const chain=()=>{const c={select:()=>c,eq:()=>c,maybeSingle:async()=>({data:null,error:null}),upsert:async()=>({data:null,error:null}),delete:()=>c};return c;};
async function page({path='/sign-in',search='',session=true,picked=false,signed={user:{id:'p1'}}}={}){
 const redirects=[],els={},el=id=>els[id]||(els[id]=stub()),store=new Map(picked?[['nova-sen:learner-confirmed:p1','1']]:[]);
 const A={ready:Promise.resolve(session?{id:'p1',email:'damien@example.invalid'}:null),user:session?{id:'p1',email:'damien@example.invalid'}:null,recovery:false,callback:'http://x/sign-in',
  require:async()=>true,safeNext:n=>/^\/(?!\/)/.test(n)&&!['/','/sign-in','/account','/who'].includes(n.split(/[?#]/)[0])?n:'',legacy:()=>({}),
  sync:{read:()=>({enabled:false}),flush:async()=>{}},snapshot:()=>({}),
  client:{auth:{signInWithPassword:async()=>({data:signed,error:null}),signUp:async()=>({data:{session:signed},error:null}),updateUser:async()=>({data:{},error:null}),signOut:async()=>({error:null})},from:chain}};
 const ctx={window:{NovaAccount:A},document:{getElementById:el,querySelectorAll:()=>[]},location:{pathname:path,search,replace:p=>redirects.push(p)},sessionStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},URLSearchParams,setTimeout,confirm:()=>true,Object,JSON,Date,console};
 vm.runInNewContext(pageSrc,ctx);await new Promise(r=>setTimeout(r,20));return {redirects,el,A};
}
const submit=async(p,fields)=>{const f=p.el('auth-form');f.email={value:fields.email,parentElement:{}};f.password={value:'pw'};f.onsubmit({preventDefault(){}});await new Promise(r=>setTimeout(r,20));};

test('opening /sign-in while signed in goes to the profile picker, never the parent account',async()=>{
 assert.deepEqual((await page({path:'/sign-in'})).redirects,['/who']);
});
test('the return URL (with its query) survives: /sign-in?next=… goes /who first',async()=>{
 const r=(await page({path:'/sign-in',search:'?next='+encodeURIComponent('/learning?lesson=maths-y3-l001')})).redirects;
 assert.deepEqual(r,['/who?next='+encodeURIComponent('/learning?lesson=maths-y3-l001')]);
});
test('email-confirmation / magic-link / OAuth return lands on /sign-in with a session and goes to /who',async()=>{
 assert.deepEqual((await page({path:'/sign-in',search:'?mode=signup'})).redirects,['/who']);
});
test('/account straight after sign-in (no learner picked yet) goes to /who',async()=>{
 assert.deepEqual((await page({path:'/account'})).redirects,['/who']);
});
test('/account opens from the Parent card (?from=who)',async()=>{
 const p=await page({path:'/account',search:'?from=who'});
 assert.deepEqual(p.redirects,[]);assert.equal(p.el('heading').textContent,'Your parent account');
});
test('/account opens once a learner has been picked this session (header Parent account link)',async()=>{
 const p=await page({path:'/account',picked:true});
 assert.deepEqual(p.redirects,[]);assert.equal(p.el('heading').textContent,'Your parent account');
});
test('billing links to /account keep working (?billing=…, ?trial=…)',async()=>{
 assert.deepEqual((await page({path:'/account',search:'?billing=unavailable'})).redirects,[]);
 assert.deepEqual((await page({path:'/account',search:'?trial=ended'})).redirects,[]);
});
test('password sign-in submit goes to /who',async()=>{
 const p=await page({session:false});await submit(p,{email:'a@b.c'});
 assert.deepEqual(p.redirects,['/who']);
});
test('sign-up with an immediate session goes to /who; with an app return URL it keeps it',async()=>{
 const p=await page({session:false});p.el('create').onclick();await submit(p,{email:'a@b.c'});assert.deepEqual(p.redirects,['/who']);
 const q=await page({session:false,search:'?next='+encodeURIComponent('/learning?lesson=x1')});await submit(q,{email:'a@b.c'});
 assert.deepEqual(q.redirects,['/who?next='+encodeURIComponent('/learning?lesson=x1')]);
});
test('no sign-in path redirects to /account any more',()=>{
 assert.doesNotMatch(pageSrc,/location\.replace\(['"]\/account/);
});

function whoApp(){
 const storage=new Map(),session=new Map(),root={innerHTML:'',addEventListener(){}};
 const ctx=vm.createContext({console,Date,Math,Set,Map,JSON,Intl,URL,URLSearchParams,Blob,FormData:class{},setTimeout,clearTimeout,setInterval,clearInterval,confirm:()=>true,
  location:{pathname:'/who',search:'',hostname:'localhost'},history:{pushState(){},replaceState(){}},
  document:{querySelector:s=>s==='#app'?root:s==='#announcement'?{textContent:''}:null,documentElement:{dataset:{},style:{setProperty(){}}},title:''},
  window:{NovaAccount:{key:k=>k,user:{id:'p1',email:'damien@example.invalid'},routines:{setActive(){},migrate(){},clear(){},hasWeek:()=>false}},addEventListener(){},scrollTo(){}},
  localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},sessionStorage:{getItem:k=>session.get(k)||null,setItem:(k,v)=>session.set(k,v)},fetch:()=>new Promise(()=>{})});
 vm.runInContext(appSrc,ctx);return s=>vm.runInContext(s,ctx);
}
test('/who shows a Parent card (name, Parent label) next to the learner cards; Parent goes to /account, children choose a learner',()=>{
 const run=whoApp();
 run(`state.profiles=[{id:'sam',name:'Sam',days:{},levels:{},plan:[]},{id:'maya',name:'Maya',days:{},levels:{},plan:[]}];state.active='sam';`);
 const html=run('whoPage()');
 assert.match(html,/class="who-card who-parent" href="\/account\?from=who"/);
 assert.match(html,/who-name">damien</);assert.match(html,/who-stage">Parent</);
 assert.match(html,/data-who="choose" data-id="sam"/);assert.match(html,/data-who="choose" data-id="maya"/);
 assert.match(html,/Add learner/);
});