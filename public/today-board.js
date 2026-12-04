import {
  dateKey,loadBoard,advance,goBack,replaceCurrent,omitCurrent,reorder,removeAt,saveDefault,
  addEntry,cleanEntry,studioRoutines,studioUrl,STORAGE_KEY,STUDIO_KEY,ICONS,ICON_LABELS,
} from './today-board-model.js';

const $ = id => document.getElementById(id);
const read = key => {try{return localStorage.getItem(key);}catch{return null;}};
const familyKey = window.NovaAccount.key('nova-sen:family:v2');
const escape = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = code => `<svg class="picture" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[code]||ICONS.lesson}"/></svg>`;
let board=loadBoard(read(STORAGE_KEY)), routines=studioRoutines(read(STUDIO_KEY)), editAt=null;
const change=$('change-dialog'), changeForm=$('change-form');
const dateLabel=() => new Date(board.date+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const routineFor = id => routines.find(r=>r.id===id);

function save(next,notice) {
  board=next;
  if (!$('read-board').hidden) window.speechSynthesis.cancel();
  try {
    localStorage.setItem(STORAGE_KEY,JSON.stringify(board));window.NovaAccount.sync?.mark();
    $('state-notice').hidden=true;
  } catch {
    $('state-notice').textContent='Could not save this board on this device. Keep it open or print today’s plan before leaving.';
    $('state-notice').hidden=false;
  }
  render();
  if (notice) $('announce').textContent=notice;
}
function prefs() {
  let state;try{state=JSON.parse(read(familyKey)||'null');}catch{}
  const p=Array.isArray(state?.profiles)?state.profiles.find(p=>p?.id===state.active):null;
  const theme=p?.theme ?? '';
  $('read-board').hidden=!(p?.audio===true&&window.speechSynthesis&&typeof window.SpeechSynthesisUtterance==='function');
  document.documentElement.dataset.theme=['cream','white','dark','contrast'].includes(theme)?theme:'cream';
  document.documentElement.dataset.spacing=p?.spacing===true?'on':'off';
  document.documentElement.style.setProperty('--scale',String([100,110,125,140].includes(p?.font)?p.font/100:1));
}
function fillRoutineMenus() {
  for (const menu of document.querySelectorAll('[data-routine-picker]')) {
    const current=menu.value;
    menu.replaceChildren(new Option('No linked routine',''),...routines.map(r=>new Option(r.title,r.id)));
    if (routineFor(current)) menu.value=current;
  }
}
function render() {
  $('date').textContent=dateLabel();
  const now=board.items[board.index];
  const slots=[['Now',now],['Next',board.items[board.index+1]],['Then',board.items[board.index+2]]];
  const launch=now&&studioUrl(routineFor(now.routineId),now.label);
  $('display').innerHTML=`${board.change?'<div class="change"><span aria-hidden="true">↔ </span>Change of plan</div>':''}<div class="board-grid">${slots.map(([label,item],i)=>`<article class="activity ${i===0?'now':''}"><h2>${label}</h2>${icon(item?.icon||(i===0?'home':'break'))}<p>${escape(item?.label||(i===0?'No more activities':'Nothing planned'))}</p>${i===0&&launch?`<a id="launch-routine" class="button primary" href="${escape(launch)}">Open routine</a>`:i===0&&item?.routineId?`<small>Linked routine unavailable here. Open <a href="/studio">Routine Studio</a>.</small>`:''}</article>`).join('')}</div>`;
  $('back').disabled=board.index===0;
  $('advance').disabled=!now;
  $('open-change').disabled=!now;
  $('add-activity').disabled=board.items.length>=12;
  $('schedule').innerHTML=board.items.length?board.items.map((item,i)=>`<article class="schedule-row"><div class="row-name">${icon(item.icon)}<div><h3>${i+1}. ${escape(item.label)} ${board.index===i?'<span class="badge">Now</span>':''}</h3>${item.routineId?`<p>${escape(routineFor(item.routineId)?.title||'Linked routine unavailable')}</p>`:''}</div></div><div class="row-buttons"><button type="button" data-row="${i}" data-task="up" ${i===0?'disabled':''} aria-label="Move ${escape(item.label)} earlier">↑</button><button type="button" data-row="${i}" data-task="down" ${i===board.items.length-1?'disabled':''} aria-label="Move ${escape(item.label)} later">↓</button><button type="button" data-row="${i}" data-task="edit" aria-label="Edit ${escape(item.label)}">Edit</button><button type="button" data-row="${i}" data-task="remove" aria-label="Remove ${escape(item.label)}">Remove</button></div></article>`).join(''):'<p>No activities on the board. Add one below.</p>';
  $('print-sheet').innerHTML=`<h1>Today’s classroom plan</h1><p>${escape(dateLabel())}</p>${board.items.length?`<ol>${board.items.map((item,i)=>`<li>${icon(item.icon)}<strong>${i+1}. ${escape(item.label)}</strong>${item.changed?'<span>(Change of plan)</span>':''}</li>`).join('')}</ol>`:'<p>No activities planned.</p>'}`;
}
function readEntry(form,id) {
  const data = new FormData(form);
  return cleanEntry({id,label:data.get('label'),icon:data.get('icon'),routineId:data.get('routine')});
}
function syncPresentation() {
  const present=location.hash==='#present';
  document.documentElement.dataset.present=String(present);
  $('present').href=present?'#main':'#present';
  $('present').textContent=present?'Exit presentation':'Present board';
}
function openEditor(index=null){
  editAt=index;
  const item=index===null?null:board.items[index];
  changeForm.reset();
  changeForm.elements.namedItem('label').setCustomValidity('');
  $('change-heading').textContent=item?'Edit activity':'Change today’s plan';
  $('replace-current').textContent=item?'Save activity':'Replace current activity';
  $('omit-current').hidden=!!item;
  if (item) {
    changeForm.elements.namedItem('label').value=item.label;
    changeForm.elements.namedItem('icon').value=item.icon;
    changeForm.elements.namedItem('routine').value=item.routineId;
  } else {
    changeForm.elements.namedItem('icon').value='change';
  }
  change.showModal();
}
for (const menu of document.querySelectorAll('[data-icon-picker]')) {
  menu.replaceChildren(...Object.entries(ICON_LABELS).map(([value,name])=>new Option(name,value)));
}
$('add-form').elements.namedItem('icon').value='lesson';
for (const menu of document.querySelectorAll('[data-routine-picker]')){
  menu.addEventListener('change',()=>{
    const label=menu.form.elements.namedItem('label');
    if (label && !label.value.trim()) label.value=routineFor(menu.value)?.title||'';
  });
}
$('add-form').addEventListener('submit',event=>{
  event.preventDefault();
  const item=readEntry(event.currentTarget,crypto.randomUUID?.()||String(Date.now()));
  if (!item) return;
  save(addEntry(board,item),`${item.label} added to today’s board.`);
  event.currentTarget.reset();
  event.currentTarget.elements.namedItem('icon').value='lesson';
  event.currentTarget.elements.namedItem('label').focus();
});
$('advance').addEventListener('click',()=>{
  const next=advance(board);
  save(next,next.items[next.index]? `Now: ${next.items[next.index].label}`:'No more activities.');
  if ($('advance').disabled) $('back').focus();
});
$('back').addEventListener('click',()=>{
  const next=goBack(board);
  save(next,`Now: ${next.items[next.index]?.label||'No more activities'}`);
  if ($('back').disabled) $('advance').focus();
});
$('open-change').addEventListener('click',()=>openEditor());
$('close-change').addEventListener('click',()=>change.close());
$('omit-current').addEventListener('click',()=>{
  const next=omitCurrent(board);
  change.close();
  save(next,`Change of plan. ${next.items[next.index]?'Now: '+next.items[next.index].label:'No more activities.'}`);
  if ($('open-change').disabled) $('present').focus();
});
changeForm.addEventListener('submit',event=>{
  event.preventDefault();
  const input=changeForm.elements.namedItem('label');
  const index=editAt;
  const item=readEntry(changeForm,board.items[index??board.index]?.id);
  if (!item) { input.setCustomValidity('Enter an activity name.'); input.reportValidity(); return; }
  if (index!==null && !board.items[index]) {change.close();return;}
  const next=index===null?replaceCurrent(board,item):{...board,items:board.items.map((prior,i)=>i===index?{...item,changed:prior.changed}:prior)};
  change.close();
  save(next,index===null?`Change of plan. Now: ${item.label}`:`${item.label} updated.`);
  if (index!==null) $('schedule').querySelector(`[data-task="edit"][data-row="${index}"]`)?.focus();
});
changeForm.elements.namedItem('label').addEventListener('input',event=>event.currentTarget.setCustomValidity(''));
$('schedule').addEventListener('click',event=>{
  const button=event.target.closest('button[data-task]');
  if (!button) return;
  const index=Number(button.dataset.row);
  if (button.dataset.task==='edit') {openEditor(index);return;}
  if (button.dataset.task==='remove') {
    save(removeAt(board,index),'Activity removed from today only.');
    $('schedule').querySelector(`[data-task="remove"][data-row="${Math.min(index,board.items.length-1)}"]`)?.focus();
    if (!board.items.length) $('add-form').elements.namedItem('label').focus();
    return;
  }
  const to=index+(button.dataset.task==='up'?-1:1);
  save(reorder(board,index,to),'Activity moved.');
  const ref=$('schedule').querySelector(`[data-task="${button.dataset.task}"][data-row="${to}"]`);
  (ref?.disabled?$('schedule').querySelector(`[data-task="edit"][data-row="${to}"]`):ref)?.focus();
});
$('save-default').addEventListener('click',()=>save(saveDefault(board),'Saved as the default for future days.'));
$('reset-day').addEventListener('click',()=>{
  if (!confirm('Replace today’s board with the saved daily default?')) return;
  save({...board,items:board.defaults.map(item=>({...item})),index:0,change:false},'Saved default loaded for today.');
});
$('print').addEventListener('click',()=>window.print());
$('read-board').addEventListener('click',()=>{
  if ($('read-board').hidden) return;
  const slots=['Now','Next','Then'];
  const spoken=board.items.slice(board.index,board.index+3).map((item,i)=>`${slots[i]}: ${item.label}.`).join(' ');
  const message=new SpeechSynthesisUtterance((board.change?'Change of plan. ':'')+(spoken||'No more activities.'));
  message.lang='en-GB';
  message.rate=.9;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(message);
});
window.addEventListener('pagehide',()=>{if (!$('read-board').hidden) window.speechSynthesis.cancel();});
window.addEventListener('hashchange',()=>{syncPresentation();$('display').focus();});
window.addEventListener('storage',event=>{
  if (event.key===familyKey) prefs();
  if (event.key===STUDIO_KEY) {routines=studioRoutines(read(STUDIO_KEY));fillRoutineMenus();render();}
  if (event.key===STORAGE_KEY && !change.open) {board=loadBoard(read(STORAGE_KEY));render();}
});
document.addEventListener('visibilitychange',()=>{
  if (!document.hidden && board.date!==dateKey()) {board=loadBoard(read(STORAGE_KEY));render();}
});
prefs();fillRoutineMenus();syncPresentation();render();
