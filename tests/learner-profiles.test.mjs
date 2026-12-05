import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
function init({parent='p1',seed}={}){
 const storage=new Map(),session=new Map(),root={innerHTML:'',addEventListener(){}};
 if(seed)storage.set('nova-sen:family:v2',JSON.stringify(seed));
 const ctx=vm.createContext({console,Date,Math,Set,Map,JSON,Intl,URL,URLSearchParams,Blob,FormData:class{},setTimeout,clearTimeout,setInterval,clearInterval,confirm:()=>true,
  location:{pathname:'/my-day',search:'',hostname:'localhost'},history:{pushState(){},replaceState(){}},
  document:{querySelector:s=>s==='#app'?root:s==='#announcement'?{textContent:''}:null,documentElement:{dataset:{},style:{setProperty(){}}},title:''},
  window:{NovaAccount:{key:k=>k,user:parent?{id:parent}:undefined},addEventListener(){},scrollTo(){}},
  localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},
  sessionStorage:{getItem:k=>session.get(k)||null,setItem:(k,v)=>session.set(k,v)},fetch:()=>new Promise(()=>{})});
 vm.runInContext(source,ctx);return {run:s=>vm.runInContext(s,ctx),root,session};
}
test('a brand-new parent has no learners and is asked to create the first one',()=>{
 const {run,root}=init();
 assert.equal(run('realLearners().length'),0);
 assert.equal(run('current'),'/who');
 run('render()');assert.match(root.innerHTML,/set up your first learner/);assert.match(root.innerHTML,/id="learner-form"/);assert.doesNotMatch(root.innerHTML,/class="sidebar"/);
});
test('creating the first learner reuses the placeholder and chooses it',()=>{
 const {run,session}=init();
 const r=JSON.parse(run(`JSON.stringify((()=>{const before=state.profiles.length;const r=saveLearner({name:'  Sam ',avatar:'owl',colour:'sky',stage:'Year 4',notes:'Quiet start'});return {before,after:state.profiles.length,name:r.profile.name,setup:!!r.profile.setup,avatar:r.profile.avatar,stage:r.profile.stage}})())`));
 assert.deepEqual(r,{before:1,after:1,name:'Sam',setup:false,avatar:'owl',stage:'Year 4'});
 run(`chooseLearner(realLearners()[0].id)`);
 assert.equal(run('profile().name'),'Sam');assert.equal(run('current'),'/my-day');assert.equal(session.get('nova-sen:learner-confirmed:p1'),'1');
});
test('picker lists learners, add card, edit and the plan cap',()=>{
 const {run,root}=init();
 run(`['Sam','Maya','Leo'].forEach(n=>saveLearner({name:n}));render()`);
 assert.equal(run('realLearners().length'),3);
 assert.match(root.innerHTML,/Who.s learning today\?/);assert.match(root.innerHTML,/data-who="choose"/);assert.match(root.innerHTML,/data-who="add"/);
 run(`saveLearner({name:'Zed'})`);assert.equal(run('realLearners().length'),4);
 assert.match(run(`saveLearner({name:'Five'}).error`),/up to 4 learners/);
 run(`render()`);assert.doesNotMatch(root.innerHTML,/data-who="add"/);
 run(`saveLearner({name:'Maya Rose',notes:'x'.repeat(500)},realLearners()[1].id)`);assert.equal(run('realLearners()[1].name'),'Maya Rose');assert.equal(run('realLearners()[1].notes.length'),300);
});
test('progress stays with each learner when switching',()=>{
 const {run}=init();
 run(`saveLearner({name:'Sam'});saveLearner({name:'Maya'});const [a,b]=realLearners();switchLearner(a.id);record('2026-01-01','break','Quiet break');switchLearner(b.id)`);
 assert.equal(run(`Object.keys(profile().days).length`),0);
 run(`switchLearner(realLearners()[0].id)`);assert.equal(run(`profile().days['2026-01-01'].events.length`),1);
});
test('removing the only learner returns to the first-learner prompt',()=>{
 const {run,root}=init();
 run(`saveLearner({name:'Sam'});removeLearner(realLearners()[0].id);render()`);
 assert.equal(run('realLearners().length'),0);assert.match(root.innerHTML,/set up your first learner/);
});
test('header dropdown is an accessible menu with ticks, add and manage',()=>{
 const {run}=init();
 run(`saveLearner({name:'Sam'});saveLearner({name:'Maya'});switchLearner(realLearners()[1].id)`);
 const html=run('learnerMenu(profile())');
 assert.match(html,/aria-haspopup="menu"/);assert.match(html,/aria-expanded="false"/);assert.match(html,/role="menu"/);
 assert.equal((html.match(/role="menuitemradio"/g)||[]).length,2);assert.match(html,/aria-checked="true"[^>]*is-active[^>]*data-learner/);assert.equal((html.match(/learner-tick/g)||[]).length,1);
 assert.match(html,/data-learner-add/);assert.match(html,/data-learner-manage/);assert.doesNotMatch(html,/<select/);
});
test('names are escaped in the picker and menu',()=>{
 const {run,root}=init();
 run(`saveLearner({name:'<img src=x onerror=alert(1)>'});render();current='/parent';render()`);
 assert.doesNotMatch(root.innerHTML,/<img src=x/);
});
test('a confirmed session is not sent back to the picker',()=>{
 const {run}=init();assert.equal(run('learnerConfirmed()'),false);run('confirmLearner()');assert.equal(run('learnerConfirmed()'),true);
 assert.equal(init({parent:null}).run('current'),'/my-day');
});