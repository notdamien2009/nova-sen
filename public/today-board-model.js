export const STORAGE_KEY = typeof window==='undefined' ? 'nova:classroom-board:v1' : window.NovaAccount.key('nova:classroom-board:v1');
export const STUDIO_KEY = typeof window==='undefined' ? 'routine-studio:v1:state' : window.NovaAccount.key('routine-studio:v1:state');
export const ICONS = {
  arrival: 'M4 19h16M5 9l7-5 7 5v10M10 19v-6h4v6',
  lesson: 'M4 5h7l1 2 1-2h7v13h-7l-1 2-1-2H4zM12 7v13',
  break: 'M12 21c-2-2-8-6-8-11a4 4 0 0 1 8-2 4 4 0 0 1 8 2c0 5-6 9-8 11z',
  lunch: 'M5 4v6m3-6v6m3-6v6m-6 0a3 3 0 0 0 6 0m-3 3v7m9 0V4c-2 2-3 6-3 9h3',
  move: 'M3 12h18M16 7l5 5-5 5M8 7l-5 5 5 5',
  home: 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6',
  change: 'M3 8h13m-4-4 4 4-4 4M21 16H8m4-4-4 4 4 4',
};
export const ICON_LABELS = {arrival:'Arrival',lesson:'Learning',break:'Break',lunch:'Food',move:'Movement',home:'Home time',change:'Change'};
const MAX_ROWS = 12;
const DEFAULT_PLAN = [
  ['Arrival','arrival'], ['Maths','lesson'], ['Break','break'],
  ['Lunch','lunch'], ['PE','move'], ['Home time','home'],
].map(([label,icon],i)=>({id:`starter-${i}`,label,icon,routineId:''}));
const freshPlan = () => DEFAULT_PLAN.map(item=>({...item}));
export function dateKey(date=new Date()){
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
const clamp = (index,len) => Math.min(len,Math.max(0,Number.isInteger(index)?index:0));
const cleanLabel = text => typeof text==='string'?text.trim().slice(0,64):'';
const cleanId = id => typeof id==='string'?id.slice(0,140):'';
export function cleanEntry(value) {
  const label = cleanLabel(value?.label);
  if (!label) return null;
  return {id:cleanId(value.id),label,icon:Object.hasOwn(ICONS,value.icon)?value.icon:'lesson',routineId:cleanId(value.routineId),changed:value.changed===true};
}
const limit = values => Array.isArray(values)?values.slice(0,MAX_ROWS).map(cleanEntry).filter(Boolean):null;
export function loadBoard(raw,date=dateKey()){
  let saved; try{saved=JSON.parse(raw||'null');}catch{}
  const defaults=limit(saved?.defaults)||freshPlan();
  return saved?.date===date && limit(saved.items)
    ? {date,defaults,items:limit(saved.items),index:clamp(saved.index,limit(saved.items).length),change:saved.change===true}
    : {date,defaults,items:defaults.map(item=>({...item})),index:0,change:false};
}
export function advance(board){
  return {...board,index:Math.min(board.index+1,board.items.length),change:false};
}
export function goBack(board){
  return {...board,index:Math.max(0,board.index-1),change:false};
}
export function replaceCurrent(board,entry){
  const item=cleanEntry(entry);
  if (!item || board.index>=board.items.length) return board;
  const items=[...board.items];
  items[board.index]={...item,id:items[board.index].id,changed:true};
  return {...board,items,change:true};
}
export function omitCurrent(board){
  if (board.index>=board.items.length) return board;
  return {...board,items:board.items.filter((_,i)=>i!==board.index),change:true};
}
export function removeAt(board,index) {
  if (index<0 || index>=board.items.length) return board;
  return {...board,items:board.items.filter((_,i)=>i!==index),index:index<board.index?board.index-1:board.index};
}
export function reorder(board,from,to){
  if (![from,to].every(i=>Number.isInteger(i)&&i>=0&&i<board.items.length) || from===to) return board;
  const items=[...board.items];
  const now=items[board.index];
  items.splice(to,0,items.splice(from,1)[0]);
  return {...board,items,index:now?items.indexOf(now):items.length};
}
export function saveDefault(board){
  return {...board,defaults:board.items.map(({changed,...item})=>item)};
}
export function addEntry(board,entry){
  const item=cleanEntry(entry);
  if (!item || board.items.length>=MAX_ROWS) return board;
  return {...board,items:[...board.items,item]};
}
const cleanStep = step => {
  if (typeof step?.id!=='string' || typeof step.label!=='string' || !step.label.trim()) return null;
  return {id:step.id.slice(0,140),label:step.label.trim().slice(0,40),i:typeof step.icon==='string'?step.icon.slice(0,64):'',minutes:Number.isInteger(step.minutes)?Math.min(180,Math.max(0,step.minutes)):0};
};
export function studioRoutines(raw){
  let data; try{data=JSON.parse(raw||'null');}catch{return [];}
  if (!data || data.version!==1) return [];
  const collection=data.collection;
  const slots=Array.isArray(collection?.routines)?collection.routines.slice(0,150):[];
  const pair=slots.filter(slot=>slot&&typeof slot==='object').map(({id,routine})=>({id,routine:id===collection?.active&&data.routine?data.routine:routine}));
  if (!pair.length && data.routine) pair.push({id:'active',routine:data.routine});
  return pair.flatMap(({id,routine})=>{
    const title=cleanLabel(routine?.title);
    if (!cleanId(id)||!title||!Array.isArray(routine?.steps)) return [];
    const seen=new Set();
    const steps=routine.steps.slice(0,200).map(cleanStep).filter(step=>step&&!seen.has(step.id)&&seen.add(step.id));
    return steps.length?[{id:cleanId(id),title,templateId:cleanId(routine.templateId),steps}]:[];
  });
}
export function studioUrl(routine,label){
  if (!routine?.steps?.length) return '';
  const fragment='#r='+encodeURIComponent(JSON.stringify({
    v:2,t:routine.templateId,title:cleanLabel(label)||routine.title,steps:routine.steps,
  }));
  return fragment.length<=10000?'/studio?classroom=1'+fragment:'';
}
