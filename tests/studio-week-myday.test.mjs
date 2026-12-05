import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
import * as SenWeek from '../public/sen-week.js';
const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
function init({week=null,hasWeek=false,senPlan}={}){
 const storage=new Map(),session=new Map(),root={innerHTML:'',addEventListener(){}};
 const routines={setActive(){},migrate(){},clear(){},hasWeek:()=>hasWeek,week:()=>week};
 const ctx=vm.createContext({console,Date,Math,Set,Map,JSON,Intl,URL,URLSearchParams,Blob,FormData:class{},setTimeout,clearTimeout,setInterval,clearInterval,confirm:()=>true,
  location:{pathname:'/my-day',search:'',hostname:'localhost'},history:{pushState(){},replaceState(){}},
  document:{querySelector:s=>s==='#app'?root:s==='#announcement'?{textContent:''}:null,documentElement:{dataset:{},style:{setProperty(){}}},title:''},
  window:{NovaAccount:{key:k=>k,user:{id:'p1'},routines},SenWeek,addEventListener(){},scrollTo(){}},
  localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},
  sessionStorage:{getItem:k=>session.get(k)||null,setItem:(k,v)=>session.set(k,v)},fetch:()=>new Promise(()=>{})});
 vm.runInContext(source,ctx);
 if(senPlan)vm.runInContext(`profile().senPlan=${JSON.stringify(senPlan)}`,ctx);
 return {run:s=>vm.runInContext(s,ctx)};
}
const day={title:'School day',startTime:'09:00',steps:[
 {id:'extra-maths',label:'Maths warm-up',icon:'extra-maths',minutes:20,lesson:{id:'maths-y3-l001',kind:'lesson',title:'Counting in 10s',subject:'Maths'}},
 {id:'extra-take-a-break',label:'Break',icon:'extra-take-a-break',minutes:10},
 {id:'lesson:sen:SEN-COM-001',label:'Listening',icon:'star',minutes:15,at:'11:00',lesson:{id:'SEN-COM-001',kind:'sen',title:'Listening',subject:'Everyday skills',tier:'build'}},
]};
test('My Day reads today from the Studio week: lesson now, next, and only the times a parent set',()=>{
 const {run}=init({hasWeek:true,week:day});
 const slots=JSON.parse(run('JSON.stringify(studioSlots())'));
 assert.equal(slots.length,3);
 assert.deepEqual(slots.map(s=>s.time),['','','11:00']); // nothing is worked out: blank unless the parent set a time (the day startTime no longer cascades)
 assert.equal(slots[0].lessonId,'maths-y3-l001');assert.equal(slots[0].detail,'Maths');assert.equal(slots[0].emoji,'🔢');
 assert.equal(slots[2].tier,'build');
 assert.ok(new Set(slots.map(s=>s.id)).size===3);assert.ok(slots.every(s=>/^[A-Za-z0-9_-]{1,80}$/.test(s.id)));
 const html=run('senDayBoard()');
 assert.match(html,/Maths warm-up/);assert.match(html,/sen-now/);assert.match(html,/sen-next/);assert.match(html,/Break/);
 assert.match(html,/data-action="open-sen" data-value="maths-y3-l001\|explore\|/);
 assert.match(html,/Listening/);
 assert.doesNotMatch(html,/data-value="\|/); // the plain Break step has no Open button
});
test('a learner who has not opened the Studio yet still sees the old SEN plan, so nothing disappears',()=>{
 const plan={version:1,slots:Object.fromEntries(['mon','tue','wed','thu','fri','sat','sun'].map(d=>[d,[{id:'s1',time:'09:00',minutes:10,kind:'activity',activity:'hello'}]])),done:{}};
 const {run}=init({hasWeek:false,senPlan:plan});
 assert.equal(run('studioSlots()'),null);
 assert.match(run('senDayBoard()'),/Hello/);
});
test('an empty Studio day shows the clear-day state, not the old plan',()=>{
 const plan={version:1,slots:Object.fromEntries(['mon','tue','wed','thu','fri','sat','sun'].map(d=>[d,[{id:'s1',time:'09:00',minutes:10,kind:'activity',activity:'hello'}]])),done:{}};
 const {run}=init({hasWeek:true,week:{title:'Today',steps:[]},senPlan:plan});
 assert.match(run('senDayBoard()'),/Your day is clear/);
});
test('Done on a Studio step is tracked per date in the learner profile',()=>{
 const {run}=init({hasWeek:true,week:day});
 const id=JSON.parse(run('JSON.stringify(studioSlots()[0].id)'));
 run(`storeSen(window.SenWeek.setDone(window.SenWeek.normalizeWeek(profile().senPlan),today(),${JSON.stringify(id)},true))`);
 const html=run('senDayBoard()');
 assert.match(html,/1 of 3 finished/);assert.match(html,/Break/);
});