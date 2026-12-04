import test from 'node:test';
import assert from 'node:assert/strict';
import {loadBoard,advance,goBack,omitCurrent,replaceCurrent,reorder,addEntry,studioRoutines,studioUrl,saveDefault} from '../public/today-board-model.js';

test('today-only changes never mark activities complete or mutate tomorrow’s board',()=>{
  const initial=loadBoard(null,'2026-12-04');
  const first=initial.items[0];
  const changed=replaceCurrent(initial,{label:'Indoor activity',icon:'change'});
  assert.equal(changed.items[0].label,'Indoor activity');
  assert.equal(changed.items[0].changed,true);
  assert.equal(changed.index,0);
  assert.equal(changed.change,true);
  const moved=advance(changed);
  assert.equal(moved.items[moved.index].label,'Maths');
  assert.equal(moved.change,false);
  assert.equal(goBack(moved).index,0);
  const omitted=omitCurrent(moved);
  assert.equal(omitted.items[omitted.index].label,'Break');
  assert.equal(omitted.change,true);
  assert.equal(omitted.items.some(i=>i.done||i.status||i.completed),false);
  assert.equal(loadBoard(JSON.stringify(omitted),'2026-12-04').items[0].label,'Indoor activity');
  const tomorrow=loadBoard(JSON.stringify(omitted),'2026-12-05');
  assert.equal(tomorrow.items[0].label,first.label);
  assert.equal(tomorrow.items.some(i=>i.label==='Maths'),true);
  assert.equal(tomorrow.change,false);
});

test('staff can explicitly save a reusable plan and reorder without changing current activity',()=>{
  let b=loadBoard(null,'2026-12-04');
  const id=b.items[b.index].id;
  b=reorder(b,0,2);
  assert.equal(b.items[b.index].id,id);
  b=addEntry(b,{id:'new',label:'Reading',icon:'lesson'});
  b=saveDefault(b);
  const tomorrow=loadBoard(JSON.stringify(b),'2026-12-05');
  assert.equal(tomorrow.items[2].id,id);
  assert.equal(tomorrow.items.at(-1).label,'Reading');
  assert.equal(tomorrow.index,0);
});

test('classroom routine snapshot strips profiles, photos and history',()=>{
  const raw=JSON.stringify({version:1,collection:{active:'test',routines:[null,{id:'test',profile:'LEARNER',routine:{title:'Stale',steps:[]}}]},routine:{title:'Test routine',templateId:'custom',steps:[{id:'step',label:'Step one',icon:'bag',minutes:1,photoDataUrl:'sensitive photo'}]}});
  const routines=studioRoutines(raw);
  assert.equal(routines.length,1);
  const launch=studioUrl(routines[0],'School activity');
  assert.match(launch,/^\/studio\?classroom=1#r=/);
  const payload=JSON.parse(decodeURIComponent(launch.split('#r=')[1]));
  assert.equal(payload.title,'School activity');
  assert.deepEqual(payload.steps,[{id:'step',label:'Step one',i:'bag',minutes:1}]);
  assert.doesNotMatch(decodeURIComponent(launch),/LEARNER|sensitive photo|Test routine/);
});
