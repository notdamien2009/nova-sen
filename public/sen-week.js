// Weekly SEN timetable: pure data plus the lesson-library and My Day markup.
// Loaded in the browser before the workspace, and imported by Node tests.
import './lesson-catalogue.js';
import './learning-picker.js';
import './skills-library.js';

export const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
export const DAY_LABELS = {mon:'Monday', tue:'Tuesday', wed:'Wednesday', thu:'Thursday', fri:'Friday', sat:'Saturday', sun:'Sunday'};
export const DAY_SHORT = {mon:'Mon', tue:'Tue', wed:'Wed', thu:'Thu', fri:'Fri', sat:'Sat', sun:'Sun'};
export const MAX_SLOTS = 16;
export const TIERS = [
  {id:'explore', label:'Explore', hint:'Sensory'},
  {id:'build', label:'Build', hint:'With help'},
  {id:'apply', label:'Apply', hint:'Have a go'},
];
export const ACTIVITIES = [
  {id:'hello', label:'Hello', emoji:'👋'},
  {id:'break', label:'Break', emoji:'☕'},
  {id:'snack', label:'Snack', emoji:'🍎'},
  {id:'lunch', label:'Lunch', emoji:'🍽️'},
  {id:'sensory', label:'Sensory break', emoji:'🫧'},
  {id:'outside', label:'Outside', emoji:'🌳'},
  {id:'move', label:'Movement', emoji:'🤸'},
  {id:'quiet', label:'Quiet time', emoji:'🌙'},
  {id:'story', label:'Story', emoji:'📖'},
  {id:'play', label:'Play', emoji:'🧸'},
  {id:'wash', label:'Wash and care', emoji:'🧼'},
  {id:'home', label:'Home time', emoji:'🏠'},
];
export const ACCESS_MODES = [
  {id:'', label:'Touch'},
  {id:'switch1', label:'One switch'},
  {id:'switch2', label:'Two switches'},
  {id:'dwell', label:'Looking'},
];
export const STRAND_EMOJI = {
  'Communication & Interaction':'💬',
  'Functional Numeracy':'🔢',
  'Independence & Life Skills':'🏠',
  'Thinking & Problem Solving':'🧩',
  'Functional Literacy':'🔤',
  'Feelings & Regulation':'💛',
  'Me, Friends & Relationships':'🤝',
  'Community & Staying Safe':'🚸',
  'My World & Creative':'🎨',
  'Sensory, Physical & Access':'👐',
  'Health & Wellbeing':'💚',
  'Preparing for Work':'🧰',
};
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SLOT_ID = /^[A-Za-z0-9_-]{1,80}$/;
const LESSON_ID = /^SEN-[A-Z]+-\d{3}$/;
const TIER_IDS = new Set(TIERS.map(t => t.id));
const ACTIVITY_IDS = new Set(ACTIVITIES.map(a => a.id));
const MINUTES = [5, 10, 15, 20, 30, 45, 60];

const fallbackEsc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const useEsc = esc => typeof esc === 'function' ? esc : fallbackEsc;
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

export function newId() {
  const id = globalThis.crypto?.randomUUID?.();
  return 's-' + (id || (Date.now().toString(36) + Math.random().toString(36).slice(2, 8)));
}
export function dayKey(date = new Date()) {
  const value = date instanceof Date ? date : new Date(date);
  return ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][value.getDay()] || 'mon';
}
export function friendlyTime(hhmm) {
  if (!TIME.test(hhmm || '')) return '';
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h < 12 ? 'am' : 'pm';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${suffix}`;
}
export function activityById(id) {
  return ACTIVITIES.find(a => a.id === id) || ACTIVITIES[1];
}
export function tierById(id) {
  return TIERS.find(t => t.id === id) || TIERS[0];
}

function cleanSlot(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const id = typeof raw.id === 'string' ? raw.id.trim().slice(0, 80) : '';
  if (!SLOT_ID.test(id)) return null;
  const time = TIME.test(raw.time) ? raw.time : '09:00';
  const requested = Number(raw.minutes);
  const minutes = MINUTES.includes(requested) ? requested : 15;
  if (raw.kind === 'lesson') {
    const lessonId = typeof raw.lessonId === 'string' && LESSON_ID.test(raw.lessonId) ? raw.lessonId : '';
    const tier = TIER_IDS.has(raw.tier) ? raw.tier : 'explore';
    return {id, time, minutes, kind:'lesson', lessonId, tier};
  }
  const activity = ACTIVITY_IDS.has(raw.activity) ? raw.activity : 'break';
  return {id, time, minutes, kind:'activity', activity};
}
function emptySlots() {
  return Object.fromEntries(DAY_KEYS.map(day => [day, []]));
}
export function emptyWeek() {
  return {version:1, slots:emptySlots(), done:{}};
}
export function normalizeWeek(value) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const slots = emptySlots();
  const incoming = source.slots && typeof source.slots === 'object' ? source.slots : {};
  for (const day of DAY_KEYS) {
    const list = Array.isArray(incoming[day]) ? incoming[day] : [];
    const seen = new Set();
    for (const item of list) {
      const slot = cleanSlot(item);
      if (!slot || seen.has(slot.id)) continue;
      seen.add(slot.id);
      slots[day].push(slot);
      if (slots[day].length >= MAX_SLOTS) break;
    }
  }
  const done = {};
  const rawDone = source.done && typeof source.done === 'object' ? source.done : {};
  for (const date of Object.keys(rawDone).filter(d => DATE.test(d)).sort().slice(-120)) {
    const ids = Array.isArray(rawDone[date]) ? rawDone[date] : [];
    const clean = [];
    for (const id of ids) {
      if (typeof id === 'string' && SLOT_ID.test(id) && !clean.includes(id)) clean.push(id);
      if (clean.length >= MAX_SLOTS) break;
    }
    if (clean.length) done[date] = clean;
  }
  return {version:1, slots, done};
}
function withDay(week, day, list) {
  const next = normalizeWeek(week);
  if (!DAY_KEYS.includes(day)) return next;
  next.slots[day] = list;
  return normalizeWeek(next);
}
export function addSlot(week, day, slot) {
  const next = normalizeWeek(week);
  if (!DAY_KEYS.includes(day) || next.slots[day].length >= MAX_SLOTS) return next;
  const clean = cleanSlot({...slot, id:slot?.id || newId()});
  if (!clean || next.slots[day].some(item => item.id === clean.id)) return next;
  next.slots[day].push(clean);
  return next;
}
export function removeSlot(week, day, id) {
  const next = normalizeWeek(week);
  if (!next.slots[day]) return next;
  next.slots[day] = next.slots[day].filter(item => item.id !== id);
  return next;
}
export function moveSlot(week, day, id, direction) {
  const next = normalizeWeek(week);
  const list = next.slots[day];
  if (!list) return next;
  const index = list.findIndex(item => item.id === id);
  const target = index + (direction < 0 ? -1 : 1);
  if (index < 0 || target < 0 || target >= list.length) return next;
  const [item] = list.splice(index, 1);
  list.splice(target, 0, item);
  return next;
}
export function updateSlot(week, day, id, patch) {
  const next = normalizeWeek(week);
  const list = next.slots[day];
  if (!list) return next;
  const index = list.findIndex(item => item.id === id);
  if (index < 0) return next;
  const clean = cleanSlot({...list[index], ...patch, id});
  if (!clean) return next;
  list[index] = clean;
  return next;
}
export function setDone(week, date, slotId, done) {
  const next = normalizeWeek(week);
  if (!DATE.test(date) || !SLOT_ID.test(slotId || '')) return next;
  const current = new Set(next.done[date] || []);
  if (done) current.add(slotId); else current.delete(slotId);
  if (current.size) next.done[date] = [...current];
  else delete next.done[date];
  return next;
}
export function sampleWeek() {
  const week = emptyWeek();
  for (const day of ['mon', 'tue', 'wed', 'thu', 'fri']) week.slots[day] = calmDay();
  return normalizeWeek(week);
}
export function calmDay() {
  const rows = [
    ['09:00', 10, 'hello'],
    ['09:15', 20, null],
    ['09:40', 15, 'snack'],
    ['10:00', 20, null],
    ['10:30', 20, 'outside'],
    ['12:00', 40, 'lunch'],
    ['13:00', 15, 'quiet'],
  ];
  return rows.map(([time, minutes, activity]) => activity
    ? {id:newId(), time, minutes, kind:'activity', activity}
    : {id:newId(), time, minutes, kind:'lesson', lessonId:'', tier:'explore'});
}
export function splitDay(slots, doneIds) {
  const done = new Set(Array.isArray(doneIds) ? doneIds : []);
  const ordered = Array.isArray(slots) ? slots : [];
  const pending = ordered.filter(slot => !done.has(slot.id));
  return {
    now: pending[0] || null,
    next: pending[1] || null,
    later: pending.slice(2),
    done: ordered.filter(slot => done.has(slot.id)),
  };
}
export function strandList(topics) {
  const seen = [];
  for (const topic of topics || []) if (topic?.strand && !seen.includes(topic.strand)) seen.push(topic.strand);
  return seen;
}
export function filterTopics(topics, {q = '', strand = 'All'} = {}) {
  const query = String(q || '').trim().toLowerCase();
  return (topics || []).filter(topic => {
    if (strand && strand !== 'All' && topic.strand !== strand) return false;
    if (!query) return true;
    const levels = topic.levels || {};
    const blob = [topic.title, topic.unit, topic.strand, levels.explore?.objective, levels.explore?.vocab, levels.build?.objective, levels.apply?.objective].join(' ').toLowerCase();
    return blob.includes(query);
  });
}
export function groupTopics(topics) {
  const groups = [];
  const index = new Map();
  for (const topic of topics || []) {
    const key = `${topic.strand}\n${topic.unit}`;
    if (!index.has(key)) {
      const group = {strand:topic.strand, unit:topic.unit, emoji:topic.emoji || STRAND_EMOJI[topic.strand] || '📘', topics:[]};
      index.set(key, group);
      groups.push(group);
    }
    index.get(key).topics.push(topic);
  }
  return groups;
}
export function presentSlot(slot, topics) {
  // A step from the Golden Steps (Routine Studio) week: it already carries its own title, picture and lesson.
  if (slot?.kind === 'step') {
    return {emoji:slot.emoji || '📌', art:slot.art || '', pic:slot.pic || '', title:slot.title || 'Step', detail:slot.detail || '', canOpen:!!slot.lessonId, lessonId:slot.lessonId || '', tier:slot.tier || 'explore', href:slot.href || ''};
  }
  if (slot?.kind === 'activity') {
    const activity = activityById(slot.activity);
    return {emoji:activity.emoji, title:activity.label, detail:'', canOpen:false};
  }
  const tier = tierById(slot?.tier);
  const topic = (topics || []).find(item => item.id === slot?.lessonId);
  if (!topic) return {emoji:'📘', title:'Learning', detail:`${tier.label} · choose a lesson`, canOpen:false, tier:tier.id};
  return {emoji:topic.emoji || STRAND_EMOJI[topic.strand] || '📘', title:topic.title, detail:tier.label, canOpen:true, lessonId:topic.id, tier:tier.id};
}

function pic(esc, shown) {
  return shown.art ? `<img src="${esc(shown.art)}" alt="" onerror="this.replaceWith(document.createTextNode(this.dataset.emoji))" data-emoji="${esc(shown.emoji)}">` : shown.pic ? shown.pic : shown.emoji;
}
function button(esc, label, action, value, cls, extra = '') {
  return `<button type="button" class="${cls}" data-action="${esc(action)}" data-value="${esc(value)}" ${extra}>${label}</button>`;
}
function slotActions(esc, slot, view, dateKey) {
  const shown = presentSlot(slot, view.topics);
  const open = shown.href && !shown.canOpen ? `<a class="button primary sen-big" href="${esc(shown.href)}">Open</a>` : shown.canOpen ? button(esc, 'Open', 'open-sen', `${shown.lessonId}|${shown.tier}|${slot.id}|${dateKey}`, 'button primary sen-big') : '';
  const done = button(esc, 'Done', 'sen-done', slot.id, 'button gold sen-big');
  return {shown, actions:`<div class="sen-actions">${open}${done}</div>`};
}
function card(esc, slot, view, dateKey, cls, kicker) {
  const {shown, actions} = slotActions(esc, slot, view, dateKey);
  return `<article class="${cls}"><p class="sen-kicker">${esc(kicker)}</p><div class="sen-pic" aria-hidden="true">${pic(esc, shown)}</div><h2>${esc(shown.title)}</h2>${shown.detail ? `<p class="sen-level-name">${esc(shown.detail)}</p>` : ''}<p class="sen-time-read">${esc([friendlyTime(slot.time), slot.minutes > 0 ? `${slot.minutes} ${slot.minutes === 1 ? 'minute' : 'minutes'}` : ''].filter(Boolean).join(' · '))}</p>${actions}</article>`;
}
export function dayBoardHtml({slots = [], doneIds = [], topics = [], dateLabel = '', clockLabel = '', dateKey = '', esc} = {}) {
  const e = useEsc(esc);
  const view = {topics};
  const parts = splitDay(slots, doneIds);
  const head = `<p class="sen-clock">${e(dateLabel)}${clockLabel ? ` · ${e(clockLabel)}` : ''}</p>`;
  if (!slots.length) {
    return `<section class="sen-board" aria-label="Today"><div class="sen-empty">${head}<div class="sen-pic" aria-hidden="true">🌤️</div><h2>Your day is clear</h2><p>Nothing is planned yet. A grown-up can add lessons, breaks and time outside.</p><a class="button primary sen-big" href="/connect">Plan today</a></div></section>`;
  }
  if (!parts.now) {
    return `<section class="sen-board" aria-label="Today">${head}<article class="sen-now sen-celebrate"><div class="sen-pic" aria-hidden="true">🌟</div><h2>All done for today</h2><p>You can rest. Tomorrow is a new day.</p><p class="sen-time-read">${parts.done.length} finished</p></article></section>`;
  }
  const later = parts.later.map(slot => {
    const shown = presentSlot(slot, topics);
    const open = shown.href && !shown.canOpen ? `<a class="button secondary" href="${e(shown.href)}">Open</a>` : shown.canOpen ? button(e, 'Open', 'open-sen', `${shown.lessonId}|${shown.tier}|${slot.id}|${dateKey}`, 'button secondary') : '';
    return `<article class="sen-later-card"><div class="sen-pic" aria-hidden="true">${pic(e, shown)}</div><div><p class="sen-kicker">Later</p><h3>${e(shown.title)}</h3><p>${[friendlyTime(slot.time) && e(friendlyTime(slot.time)), shown.detail && e(shown.detail)].filter(Boolean).join(' · ')}</p></div><div class="sen-actions">${open}${button(e, 'Done', 'sen-done', slot.id, 'button secondary')}</div></article>`;
  }).join('');
  const finished = parts.done.length ? `<details class="sen-finished"><summary>Finished · ${parts.done.length}</summary>${parts.done.map(slot => {
    const shown = presentSlot(slot, topics);
    return `<div class="sen-done-row"><span aria-hidden="true">${pic(e, shown)}</span><span>${e(shown.title)}</span>${button(e, 'Undo', 'sen-undo', slot.id, 'button subtle')}</div>`;
  }).join('')}</details>` : '';
  const count = `<p class="sen-progress">${parts.done.length} of ${slots.length} finished</p>`;
  return `<section class="sen-board" aria-label="Today">${head}${count}<div class="sen-now-wrap">${card(e, parts.now, view, dateKey, 'sen-now', 'Now')}</div>${parts.next ? `<div class="sen-next-wrap">${card(e, parts.next, view, dateKey, 'sen-next', 'Next')}</div>` : '<p class="sen-quiet">Nothing after this.</p>'}${later ? `<div class="sen-later"><h3>Later</h3>${later}</div>` : ''}${finished}</section>`;
}

function strandButtons(e, strands, current, action) {
  const items = ['All', ...strands];
  return `<div class="sen-strands" role="group" aria-label="Subject">${items.map(name => {
    const topicEmoji = name === 'All' ? '✨' : (STRAND_EMOJI[name] || '📘');
    const label = name === 'All' ? 'All' : name;
    return button(e, `<span aria-hidden="true">${topicEmoji}</span><span>${e(label)}</span>`, action, name, `sen-strand ${current === name ? 'is-on' : ''}`, `aria-pressed="${current === name}"`);
  }).join('')}</div>`;
}
function topicCard(e, topic, action) {
  const levels = TIERS.filter(tier => topic.levels?.[tier.id]).map(tier => button(e, `<strong>${e(tier.label)}</strong><small>${e(tier.hint)}</small>`, action, `${topic.id}|${tier.id}`, `sen-level sen-level-${tier.id}`)).join('');
  return `<article class="sen-topic"><div class="sen-pic" aria-hidden="true">${topic.emoji || '📘'}</div><h3>${e(topic.title)}</h3><div class="sen-levels">${levels}</div></article>`;
}
export function libraryHtml({topics = [], ui = {}, catalogueReady = true, esc} = {}) {
  const e = useEsc(esc);
  const strands = strandList(topics);
  const shown = filterTopics(topics, {q:ui.libQ, strand:ui.libStrand || 'All'});
  const groups = groupTopics(shown);
  const body = !catalogueReady
    ? '<div class="empty"><strong>Preparing the lessons</strong><p>Checking the lesson files.</p></div>'
    : !topics.length
      ? '<div class="empty"><strong>No lessons yet</strong><p>The lesson catalogue has not been added to this copy of the site.</p></div>'
      : !shown.length
        ? '<div class="empty"><strong>Nothing matches</strong><p>Try another word, or choose All.</p></div>'
        : groups.map(group => `<section class="sen-unit"><h2><span aria-hidden="true">${group.emoji}</span> ${e(group.unit)}</h2><p>${e(group.strand)}</p><div class="sen-topics">${group.topics.map(topic => topicCard(e, topic, 'open-sen')).join('')}</div></section>`).join('');
  return `<header class="sen-page-head"><span class="eyebrow">LESSON LIBRARY</span><h1>Lessons</h1><p>Choose a topic, then Explore, Build or Apply. Explore is sensory. Build is with help. Apply is having a go.</p></header><label class="sen-search">Search<input id="sen-lib-search" type="search" value="${e(ui.libQ || '')}" placeholder="Try hands, numbers, feelings" autocomplete="off"></label>${strandButtons(e, strands, ui.libStrand || 'All', 'sen-lib-strand')}<div class="sen-library">${body}</div>`;
}

function pickerHtml(e, topics, ui) {
  const shown = filterTopics(topics, {q:ui.q, strand:ui.strand || 'All'});
  const activities = `<div class="sen-picks">${ACTIVITIES.map(activity => button(e, `<span aria-hidden="true">${activity.emoji}</span>${e(activity.label)}`, 'sen-pick-activity', activity.id, 'sen-pick')).join('')}</div>`;
  const lessons = groupTopics(shown).map(group => `<section class="sen-unit"><h3><span aria-hidden="true">${group.emoji}</span> ${e(group.unit)}</h3><div class="sen-topics">${group.topics.map(topic => topicCard(e, topic, 'sen-pick-lesson')).join('')}</div></section>`).join('');
  return `<section class="sen-picker" aria-label="Choose what happens"><div class="sen-picker-top"><h2>Add to ${e(DAY_LABELS[ui.day] || 'this day')}</h2>${button(e, 'Back', 'sen-picker-close', '', 'button secondary')}</div><label class="sen-search">Search lessons<input id="sen-pick-search" type="search" value="${e(ui.q || '')}" placeholder="Search lessons" autocomplete="off"></label><h3>Breaks and activities</h3>${activities}${strandButtons(e, strandList(topics), ui.strand || 'All', 'sen-pick-strand')}<h3>Lessons</h3>${lessons || '<p>No lessons match.</p>'}</section>`;
}
export function editorHtml({week, ui = {}, topics = [], todayKey = '', access = '', cloud = '', esc} = {}) {
  const e = useEsc(esc);
  const plan = normalizeWeek(week);
  const day = DAY_KEYS.includes(ui.day) ? ui.day : (todayKey || 'mon');
  const slots = plan.slots[day];
  const days = `<div class="sen-days" role="group" aria-label="Day of the week">${DAY_KEYS.map(key => button(e, `<span>${e(DAY_SHORT[key])}</span>${key === todayKey ? '<small>Today</small>' : ''}`, 'sen-day', key, `sen-day ${key === day ? 'is-on' : ''}`, `aria-pressed="${key === day}"`)).join('')}</div>`;
  const accessRow = `<div class="sen-access" role="group" aria-label="How lessons open">${ACCESS_MODES.map(mode => button(e, e(mode.label), 'sen-access', mode.id, `sen-access-btn ${access === mode.id ? 'is-on' : ''}`, `aria-pressed="${access === mode.id}"`)).join('')}</div>`;
  const rows = slots.map((slot, index) => {
    const shown = presentSlot(slot, topics);
    const minuteChoices = MINUTES.map(mins => `<option value="${mins}" ${mins === slot.minutes ? 'selected' : ''}>${mins} min</option>`).join('');
    return `<li class="sen-slot"><label class="sen-time-label">Time<input class="sen-time" type="time" value="${e(slot.time)}" data-value="${e(slot.id)}" aria-label="Time for ${e(shown.title)}"></label><label class="sen-mins-label">How long<select class="sen-mins" data-value="${e(slot.id)}" aria-label="Minutes for ${e(shown.title)}">${minuteChoices}</select></label><div class="sen-slot-main"><span class="sen-pic" aria-hidden="true">${shown.emoji}</span><div><strong>${e(shown.title)}</strong><p>${e(shown.detail || 'Activity')}</p></div>${button(e, 'Change', 'sen-change', slot.id, 'button secondary')}</div><div class="sen-slot-actions">${button(e, 'Up', 'sen-move', `${slot.id}|up`, 'button secondary', index === 0 ? 'disabled' : '')}${button(e, 'Down', 'sen-move', `${slot.id}|down`, 'button secondary', index === slots.length - 1 ? 'disabled' : '')}${button(e, 'Remove', 'sen-remove', slot.id, 'button danger')}</div></li>`;
  }).join('');
  const list = slots.length
    ? `<ol class="sen-slot-list">${rows}</ol>`
    : `<div class="sen-empty"><div class="sen-pic" aria-hidden="true">📅</div><h2>Nothing on ${e(DAY_LABELS[day])}</h2><p>Add a lesson or a break. Or start with a calm day and change it.</p>${button(e, 'Use a calm day', 'sen-calm', day, 'button primary sen-big')}</div>`;
  const picker = ui.picker ? pickerHtml(e, topics, {...ui, day}) : '';
  return `<header class="sen-page-head"><span class="eyebrow">GOLDEN STEPS ROUTINE</span><h1>This week</h1><p>Tap a day. Add a lesson or a break. Up and Down change the order.</p></header>${days}${picker || `${list}<div class="sen-editor-actions">${button(e, 'Add something', 'sen-add', day, 'button primary sen-big')}</div>`}<section class="sen-access-wrap"><h2>How lessons open</h2><p>This follows the learner into every lesson.</p>${accessRow}</section>${cloud ? `<p class="sen-cloud" role="status">${e(cloud)}</p>` : ''}`;
}

const SenWeek = {DAY_KEYS, DAY_LABELS, DAY_SHORT, MAX_SLOTS, TIERS, ACTIVITIES, ACCESS_MODES, STRAND_EMOJI, newId, dayKey, friendlyTime, activityById, tierById, emptyWeek, normalizeWeek, addSlot, removeSlot, moveSlot, updateSlot, setDone, calmDay, sampleWeek, splitDay, strandList, filterTopics, groupTopics, presentSlot, dayBoardHtml, libraryHtml, editorHtml};
if (typeof window !== 'undefined') window.SenWeek = SenWeek;
