import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
function fixture(){
 const entries=new Map(),events=new Map();
 const markup={innerHTML:'',addEventListener(){}}, frameWindow={};
 const location={hostname:'localhost',origin:'http://localhost',pathname:'/games',search:''};
 const window={NovaAccount:{key:x=>x},scrollTo(){},addEventListener(type,listener){events.set(type,listener)}};
 const document={querySelector:x=>x==='#app'?markup:x==='.arcade-frame'?{contentWindow:frameWindow}:null,documentElement:{dataset:{},style:{setProperty(){}}}};
 const localStorage={getItem:k=>entries.get(k)||null,setItem:(k,v)=>entries.set(k,String(v))};
 const ctx=vm.createContext({console,window,document,location,localStorage,history:{pushState(){},replaceState(){}},fetch:()=>new Promise(()=>{}),URL,matchMedia:()=>({matches:false})});
 vm.runInContext(source,ctx);
 const run=s=>vm.runInContext(s,ctx);
 run("catalog.games=[{id:'letter-trace',title:'Letter Trace',category:'Thinking',url:'/games/letter-trace.html'},{id:'bubble-garden',title:'Bubble Garden',category:'Sensory',url:'/games/nova-sensory/bubble-garden.html',sensory:true}];catalog.hosted=true;catalogueReady=true;");
 return {run,entries,events,markup,frameWindow};
}
test('arcade opens without the workspace wrapper and uses a viewport-sized isolated frame',()=>{
 const {run,markup,events,frameWindow}=fixture();
 run("profile().arcadeTargets='large';profile().arcadeMotion=true;render()");
 assert.match(markup.innerHTML, /arcade-library/);assert.doesNotMatch(markup.innerHTML,/class="sidebar"/);
 run("openItem('game','letter-trace')");
 assert.match(markup.innerHTML,/arcade-frame/);assert.doesNotMatch(markup.innerHTML,/allow-same-origin/);
 assert.match(markup.innerHTML,/nova-motion=on/);assert.match(markup.innerHTML,/nova-targets=large/);
 events.get('message')({source:{},data:{type:'nova-arcade-exit'}});
 assert.match(markup.innerHTML,/arcade-frame/);
 events.get('message')({source:frameWindow,data:{type:'nova-arcade-exit'}});
 assert.match(markup.innerHTML,/arcade-library/);assert.doesNotMatch(markup.innerHTML,/arcade-frame/);
});
test('optional routine game choice returns to its same step without marking progression',()=>{
 const {run,entries,markup,events,frameWindow}=fixture();
 entries.set('routine-studio:v1:state',JSON.stringify({routine:{title:'After school',steps:[{id:'water',label:'Drink water'}]}}));
 run("current='/my-day';addRoutineRule('active','afternoon','','today',today(),['letter-trace','letter-trace','bubble-garden']);let r=dayRoutines(today())[0];markRoutine(today(),r.id,0);runningRoutine={date:today(),id:r.id,learner:profile().id};render()");
 assert.match(markup.innerHTML,/Choose a game/);assert.match(markup.innerHTML,/Skip game/);assert.match(markup.innerHTML,/Bubble Garden/);
 run("launchRoutineGame('invalid')");assert.doesNotMatch(markup.innerHTML,/arcade-frame/);
 run("launchRoutineGame('letter-trace')");assert.match(markup.innerHTML,/Back to routine/);
 events.get('message')({source:frameWindow,data:{type:'nova-arcade-exit'}});
 assert.match(markup.innerHTML,/What’s next\?/);assert.match(markup.innerHTML,/1 of 2 steps finished/);
});
