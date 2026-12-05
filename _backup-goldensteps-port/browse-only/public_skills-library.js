// Golden Steps lesson libraries: the child "My Skills" tab, the Spelling & Times Tables page and the parent "Lesson library".
// Markup and small UI state only. app.js owns rendering, the learner and the lesson viewer, and passes a `host` object to act().
// Loaded by sen-week.js (like learning-picker.js); sets window.GsLibrary.
//
// Wording rule: child pages say "My Skills", parent pages say "SEN lessons". Never use labels that describe a child as less able.
import { SENSORY_TIERS, filterLessons, strandsOf } from './lesson-catalogue.js';

export const CHILD_LABEL = 'My Skills';
export const PARENT_LABEL = 'SEN lessons';
export const ART = {
  sen: '/art/my-skills.png',
  fun: '/art/fun-pack.png',
  times: '/art/times-tables.png',
  spelling: '/art/spelling.png',
};
export const DAYS = [
  { id: 'mon', label: 'Mon', long: 'Monday' }, { id: 'tue', label: 'Tue', long: 'Tuesday' },
  { id: 'wed', label: 'Wed', long: 'Wednesday' }, { id: 'thu', label: 'Thu', long: 'Thursday' },
  { id: 'fri', label: 'Fri', long: 'Friday' }, { id: 'sat', label: 'Sat', long: 'Saturday' },
  { id: 'sun', label: 'Sun', long: 'Sunday' },
];
const TIER_LABEL = { explore: 'Explore', build: 'Build', apply: 'Apply' };
export const SKILLS_PAGE = 12;
export const LIB_PAGE = 12;

const todayDay = () => ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][new Date().getDay()];
const ui = {
  skills: { strand: 'All', tier: 'explore', limit: 0, q: '' },
  lib: { tab: 'sen', q: '', strand: 'All', year: 0, day: '', limit: 0, msg: '', busy: false },
};
export const getState = () => ({ skills: { ...ui.skills }, lib: { ...ui.lib } });
export function resetState() {
  Object.assign(ui.skills, { strand: 'All', tier: 'explore', limit: 0, q: '' });
  Object.assign(ui.lib, { tab: 'sen', q: '', strand: 'All', year: 0, day: '', limit: 0, msg: '', busy: false });
}

const esc0 = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const E = ctx => ctx?.esc || esc0;
const niceTitle = item => { const t = String(item?.title || ''); return t.includes(' — ') ? t.split(' — ').pop() : t; };
const img = (src, cls = 'gl-art') => `<img class="${cls}" src="${src}" alt="" width="320" height="200" loading="lazy">`;

/* ---------- which lesson comes next ---------- */

/** First item the learner has not opened or finished yet, with its place in the list ("Lesson 4 of 50"). */
export function nextInList(list, doneIds) {
  const done = doneIds instanceof Set ? doneIds : new Set(doneIds || []);
  const i = list.findIndex(x => !done.has(x.id));
  return { list, item: i < 0 ? null : list[i], index: i < 0 ? list.length : i + 1, total: list.length,
    finished: list.filter(x => done.has(x.id)).length };
}
/** Times Tables packs in the order a learner at this Maths level should meet them (Y3 Y4 first for Years 3 and 4, otherwise Y5 Y6 first). */
export function orderedTimesTables(extras, mathsLevel) {
  const list = (extras || []).slice().sort((a, b) => String(a.id).localeCompare(String(b.id)));
  return Number(mathsLevel) >= 5 ? list.slice().reverse() : list;
}

/* ---------- child: My Skills tab ---------- */

function skillCard(r, ctx, tier) {
  const e = E(ctx);
  const tiers = (r.tiers && r.tiers.length ? r.tiers : SENSORY_TIERS);
  const level = tiers.includes(tier) ? tier : tiers[0];
  const chips = tiers.map(t => `<button type="button" class="sen-level sen-level-${t} gl-chip" data-action="open-sen" data-value="${e(`${r.id}|${t}||`)}" aria-label="${e(`${TIER_LABEL[t]}: ${r.title}`)}"><strong>${TIER_LABEL[t]}</strong></button>`).join('');
  const finished = ctx.done?.has?.(r.id);
  return `<article class="sen-topic gl-skill ${finished ? 'is-done' : ''}"><div class="gl-skill-head"><span class="sen-pic" aria-hidden="true">${e(r.emoji)}</span><div><h3>${e(r.title)}</h3><p>${e(r.topic)}${finished ? ' · Done before' : ''}</p></div></div><button type="button" class="button primary gl-open" data-action="open-sen" data-value="${e(`${r.id}|${level}||`)}">Open activity</button><div class="gl-chips" role="group" aria-label="${e(`Choose a level for ${r.title}`)}">${chips}</div></article>`;
}

/** The "My Skills" tab body. ctx: {records (every lesson), learner, done:Set, search, esc} */
export function skillsHtml(ctx) {
  const e = E(ctx), s = ui.skills;
  const own = filterLessons(ctx.records, { subject: 'Everyday skills' });
  if (!own.length) return `<div class="empty"><strong>${CHILD_LABEL} is coming soon</strong><p>These activities have not been added to this copy of the site yet. Nothing is wrong.</p></div>`;
  const strands = strandsOf(own);
  if (!strands.includes(s.strand)) s.strand = 'All';
  const q = String(s.q || '').trim();
  const list = filterLessons(ctx.records, { subject: 'Everyday skills', strand: s.strand, q });
  const next = nextInList(own, ctx.done);
  const shown = list.slice(0, s.limit || SKILLS_PAGE);
  const nextCard = next.item && !q && s.strand === 'All'
    ? `<section class="gl-next" aria-label="Your next activity"><span class="gl-next-art">${img(ART.sen)}</span><div class="gl-next-main"><span class="eyebrow">UP NEXT · ${CHILD_LABEL.toUpperCase()}</span><h3>${e(next.item.title)}</h3><p>${e(next.item.topic)} · Lesson ${next.index} of ${next.total}</p></div><button type="button" class="button primary" data-action="open-sen" data-value="${e(`${next.item.id}|${s.tier}||`)}">Open activity</button></section>`
    : '';
  const tierPills = `<div class="gl-pills" role="group" aria-label="Choose a level">${SENSORY_TIERS.map(t => `<button type="button" class="sen-strand ${s.tier === t ? 'is-on' : ''}" aria-pressed="${s.tier === t}" data-action="gl-skill-tier" data-value="${t}">${TIER_LABEL[t]}</button>`).join('')}</div>`;
  const strandSel = `<label class="gl-field">Topic area<select data-gl-select="skills-strand"><option value="All" ${s.strand === 'All' ? 'selected' : ''}>All topic areas (${own.length})</option>${strands.map(x => `<option value="${e(x)}" ${s.strand === x ? 'selected' : ''}>${e(x)} (${own.filter(r => r.strand === x).length})</option>`).join('')}</select></label>`;
  const search = `<label class="search gl-field">Find an activity<input type="search" data-gl-input="skills" value="${e(s.q)}" placeholder="Try hands, numbers, feelings" autocomplete="off"></label>`;
  const body = list.length
    ? `<div class="sen-topics gl-grid">${shown.map(r => skillCard(r, ctx, s.tier)).join('')}</div>${list.length > shown.length ? `<div class="lp-more"><button type="button" class="button secondary" data-action="gl-skill-more" data-value="">Show ${Math.min(SKILLS_PAGE, list.length - shown.length)} more</button><span class="lp-count" role="status">Showing ${shown.length} of ${list.length}</span></div>` : ''}`
    : '<div class="empty"><strong>Nothing matches</strong><p>Try a shorter word, or choose All topic areas.</p></div>';
  return `<section class="gl-skills"><div class="gl-skills-head"><div><span class="eyebrow">${CHILD_LABEL.toUpperCase()}</span><h2>${CHILD_LABEL}</h2><p>Everyday skills, at your own pace. Explore is sensory. Build is with help. Apply is having a go.</p></div>${img(ART.sen, 'gl-art gl-head-art')}</div>${nextCard}<div class="gl-filters">${strandSel}${search}<div class="gl-field"><span class="gl-label">Level for “Open activity”</span>${tierPills}</div></div>${body}</section>`;
}

/* ---------- child: Spelling & Times Tables page ---------- */

function practiceCard({ art, eyebrow, title, line, btn, empty }) {
  return `<article class="subject-tile gl-practice ${empty ? 'is-soon' : ''}">${img(art, 'subject-art gl-practice-art')}<span class="eyebrow">${eyebrow}</span><h2>${title}</h2><p>${line}</p>${btn || ''}</article>`;
}
/** The page body. ctx: {learner, extras, senRecords, spelling, done:Set, esc} */
export function practiceHtml(ctx) {
  const e = E(ctx);
  const tt = nextInList(orderedTimesTables(ctx.extras, ctx.learner?.levels?.Maths), ctx.done);
  const spell = nextInList(ctx.spelling || [], ctx.done);
  const sen = nextInList((ctx.senRecords || []).filter(r => r.subject === 'Everyday skills'), ctx.done);
  const ttCard = tt.total
    ? practiceCard({ art: ART.times, eyebrow: 'TIMES TABLES TIME', title: 'Times Tables',
      line: tt.item ? `Next: ${e(niceTitle(tt.item))} · Pack ${tt.index} of ${tt.total}` : 'You have finished every pack. Open one again any time.',
      btn: `<button type="button" class="button primary" data-action="gl-practice-open" data-value="times|${e((tt.item || tt.list[0]).id)}">${tt.item ? 'Open next' : 'Open again'}</button>` })
    : practiceCard({ art: ART.times, eyebrow: 'TIMES TABLES TIME', title: 'Times Tables', line: 'Times Tables packs are on their way.', empty: true });
  const spCard = spell.total
    ? practiceCard({ art: ART.spelling, eyebrow: 'SPELLING TIME', title: 'Spelling',
      line: spell.item ? `Next: ${e(niceTitle(spell.item))} · Lesson ${spell.index} of ${spell.total}` : 'You have finished every spelling lesson.',
      btn: `<button type="button" class="button primary" data-action="gl-practice-open" data-value="spelling|${e((spell.item || spell.list[0]).id)}">${spell.item ? 'Open next' : 'Open again'}</button>` })
    : practiceCard({ art: ART.spelling, eyebrow: 'SPELLING TIME', title: 'Spelling', line: 'Spelling packs are on their way. Nothing is wrong, they are not ready yet.', empty: true });
  const skCard = sen.total
    ? practiceCard({ art: ART.sen, eyebrow: `${CHILD_LABEL.toUpperCase()} TIME`, title: CHILD_LABEL,
      line: sen.item ? `Next: ${e(sen.item.title)} · Lesson ${sen.index} of ${sen.total}` : 'You have finished every activity. Open one again any time.',
      btn: `<button type="button" class="button primary" data-action="gl-practice-open" data-value="sen|${e((sen.item || sen.list[0]).id)}">${sen.item ? 'Open next' : 'Open again'}</button><button type="button" class="button secondary" data-action="gl-skills-tab" data-value="">See all ${CHILD_LABEL}</button>` })
    : '';
  return `<section class="gl-practice-page"><div class="subject-grid gl-practice-grid">${ttCard}${spCard}${skCard}</div><p class="gl-note">Your next one opens by itself, one after another. A grown-up can choose a different one in the Parent Hub.</p></section>`;
}

/* ---------- parent: Lesson library ---------- */

/** Everything the parent can browse, as one shape. ctx: {records, fun, extras, spelling} */
export function libraryTabs(ctx) {
  const recs = ctx.records || [];
  const ks2 = id => recs.filter(r => r.subject === id);
  const tabs = [
    { id: 'sen', label: PARENT_LABEL, pack: 'sen', kind: 'sen', items: recs.filter(r => r.subject === 'Everyday skills') },
    ...['Maths', 'English', 'Science', 'Geography', 'History'].map(s => ({ id: s, label: s, pack: s.toLowerCase(), kind: 'ks2', items: ks2(s) })),
    { id: 'fun', label: 'Fun Packs', pack: 'fun', kind: 'fun', items: (ctx.fun || []).map(x => ({ ...x, kind: 'fun', title: niceTitle(x) })) },
    { id: 'times', label: 'Times Tables', pack: 'times-tables', kind: 'extra', items: (ctx.extras || []).map(x => ({ ...x, kind: 'extra' })) },
    { id: 'spelling', label: 'Spelling', pack: 'spelling', kind: 'spelling', items: (ctx.spelling || []).map(x => ({ ...x, kind: 'spelling' })) },
  ];
  // SEN lessons and the three ready-made packs always show. A school subject shows once it has lessons.
  return tabs.filter(t => t.id === 'sen' || t.id === 'times' || t.id === 'spelling' || t.id === 'fun' || t.items.length);
}

function libCard(r, tab, ctx) {
  const e = E(ctx), L = ui.lib;
  const day = DAYS.find(d => d.id === (L.day || todayDay()));
  if (tab.kind === 'sen') {
    const tiers = (r.tiers && r.tiers.length ? r.tiers : SENSORY_TIERS);
    return `<article class="sen-topic gl-lib-card"><div class="gl-skill-head"><span class="sen-pic" aria-hidden="true">${e(r.emoji)}</span><div><h3>${e(r.title)}</h3><p>${e(r.topic)}${r.strand ? ' · ' + e(r.strand) : ''}</p></div></div><div class="gl-lib-actions"><button type="button" class="button primary" data-action="gl-lib-add" data-value="${e(r.id)}">Add to timetable · ${e(day.label)}</button><button type="button" class="button secondary" data-action="open-sen" data-value="${e(`${r.id}|${tiers[0]}||`)}">Open activity</button></div></article>`;
  }
  if (tab.kind === 'ks2') {
    return `<article class="sen-topic gl-lib-card"><div class="gl-skill-head"><span class="sen-pic" aria-hidden="true">${e(r.emoji)}</span><div><h3>${e(r.title)}</h3><p>${e(r.subject)} · Year ${r.year} · Lesson ${r.number}</p></div></div><div class="gl-lib-actions"><button type="button" class="button primary" data-action="gl-lib-add" data-value="${e(r.id)}">Add to timetable · ${e(day.label)}</button><button type="button" class="button secondary" data-action="open-lesson" data-value="${e(r.id)}">Open activity</button></div></article>`;
  }
  // Fun Pack lessons and Times Tables packs are added as a whole pack (the day opens the next one), so a single card only opens.
  const art = tab.kind === 'fun' ? ART.fun : ART.times;
  const open = tab.kind === 'fun' ? 'open-fun' : 'open-extra';
  return `<article class="sen-topic gl-lib-card"><div class="gl-skill-head"><span class="gl-thumb">${img(art, 'gl-art')}</span><div><h3>${e(r.title)}</h3><p>${r.year ? 'Year ' + r.year + ' · ' : ''}${r.number ? 'Lesson ' + r.number : 'Practice pack'}</p></div></div><div class="gl-lib-actions"><button type="button" class="button secondary" data-action="${open}" data-value="${e(r.id)}">Open activity</button></div></article>`;
}

/** The Parent Hub "Lesson library" section body. ctx: {records, fun, extras, spelling, learner, esc, canAdd} */
export function libraryHtml(ctx) {
  const e = E(ctx), L = ui.lib;
  const tabs = libraryTabs(ctx);
  if (!tabs.some(t => t.id === L.tab)) L.tab = 'sen';
  const tab = tabs.find(t => t.id === L.tab);
  const day = L.day || todayDay();
  if (!L.day) L.day = day;
  const name = ctx.learner?.name || 'this learner';
  const strands = tab.kind === 'sen' ? strandsOf(tab.items) : [];
  if (tab.kind === 'sen' && !strands.includes(L.strand)) L.strand = 'All';
  const years = tab.kind === 'ks2' ? [...new Set(tab.items.map(r => r.year))].filter(Boolean).sort() : [];
  const q = String(L.q || '').trim().toLowerCase();
  let list = tab.items.filter(r => {
    if (tab.kind === 'sen' && L.strand !== 'All' && r.strand !== L.strand) return false;
    if (tab.kind === 'ks2' && L.year && !q && r.year !== Number(L.year)) return false;
    if (tab.kind === 'fun' && L.year && !q && r.year !== Number(L.year)) return false;
    if (q) return `${r.title} ${r.topic || ''} ${r.strand || ''} ${r.number ? 'lesson ' + r.number : ''} ${r.year ? 'year ' + r.year : ''}`.toLowerCase().includes(q);
    return true;
  });
  const shown = list.slice(0, L.limit || LIB_PAGE);
  const tabBar = `<div class="tabs gl-tabs" role="group" aria-label="Lesson library type">${tabs.map(t => `<button type="button" class="button ${t.id === L.tab ? 'primary' : 'secondary'}" aria-pressed="${t.id === L.tab}" data-action="gl-lib-tab" data-value="${e(t.id)}">${e(t.label)}<small> · ${t.items.length}</small></button>`).join('')}</div>`;
  const dayBar = `<div class="gl-field"><span class="gl-label">Add to ${e(name)}’s timetable on</span><div class="gl-pills" role="group" aria-label="Choose a day">${DAYS.map(d => `<button type="button" class="sen-day ${d.id === day ? 'is-on' : ''}" aria-pressed="${d.id === day}" data-action="gl-lib-day" data-value="${d.id}">${d.label}</button>`).join('')}</div></div>`;
  const filters = [];
  if (tab.kind === 'sen') filters.push(`<label class="gl-field">Topic area<select data-gl-select="lib-strand"><option value="All" ${L.strand === 'All' ? 'selected' : ''}>All topic areas (${tab.items.length})</option>${strands.map(x => `<option value="${e(x)}" ${L.strand === x ? 'selected' : ''}>${e(x)} (${tab.items.filter(r => r.strand === x).length})</option>`).join('')}</select></label>`);
  if (tab.kind === 'ks2' || tab.kind === 'fun') {
    const ys = tab.kind === 'fun' ? [...new Set(tab.items.map(r => r.year))].filter(Boolean).sort() : years;
    filters.push(`<label class="gl-field">Year<select data-gl-select="lib-year"><option value="0" ${!L.year ? 'selected' : ''}>All years</option>${ys.map(y => `<option value="${y}" ${Number(L.year) === y ? 'selected' : ''}>Year ${y}</option>`).join('')}</select></label>`);
  }
  filters.push(`<label class="search gl-field">Find a lesson<input type="search" data-gl-input="lib" value="${e(L.q)}" placeholder="A word or a lesson number" autocomplete="off"></label>`);
  const packBtn = tab.items.length
    ? `<div class="gl-pack"><div><strong>${e(tab.label)} pack</strong><p>Each day opens the next lesson by itself, with “Lesson 4 of 50”. You can still choose a lesson yourself below.</p></div><button type="button" class="button gold" data-action="gl-lib-pack" data-value="${e(tab.pack)}">Add the ${e(tab.label)} pack · ${e(DAYS.find(d => d.id === day).label)}</button></div>`
    : '';
  const note = L.msg ? `<div class="notice gl-msg" role="status">${e(L.msg)}</div>` : '';
  const body = tab.items.length
    ? (list.length ? `<div class="sen-topics gl-grid">${shown.map(r => libCard(r, tab, ctx)).join('')}</div>${list.length > shown.length ? `<div class="lp-more"><button type="button" class="button secondary" data-action="gl-lib-more" data-value="">Show ${Math.min(LIB_PAGE, list.length - shown.length)} more</button><span class="lp-count" role="status">Showing ${shown.length} of ${list.length}</span></div>` : ''}` : '<div class="empty"><strong>Nothing matches</strong><p>Try a shorter word, or clear a filter.</p></div>')
    : `<div class="empty"><strong>${e(tab.label)} is coming soon</strong><p>These lessons are not ready yet. They will appear here by themselves once they are added.</p></div>`;
  return `<section class="section gl-library" id="lesson-library"><div class="section-head"><div><span class="eyebrow">PARENT LIBRARY</span><h2>Lesson library</h2><p>Browse every lesson and add it to ${e(name)}’s timetable. ${PARENT_LABEL} are in the first tab.</p></div></div>${tabBar}<div class="gl-bar">${dayBar}</div>${packBtn}${note}<div class="gl-filters">${filters.join('')}</div>${body}</section>`;
}

/* ---------- adding to a timetable ---------- */

/**
 * The one place the library talks to the timetable. It calls the per-learner Studio API
 * window.NovaAccount.routines.addToTimetable(learnerId, day, {lessonId | packId, ...}) when the page has it
 * (a signed-in parent account). Without it, a SEN lesson falls back to the older week plan (senPlan) through host.legacyAdd,
 * and anything else says plainly that it cannot be saved here.
 */
export async function addToTimetable(host, learnerId, day, spec) {
  const R = globalThis.window?.NovaAccount?.routines;
  if (typeof R?.addToTimetable === 'function') return R.addToTimetable(learnerId, day, spec);
  if (spec.lessonId && spec.kind === 'sen' && typeof host.legacyAdd === 'function') return host.legacyAdd(learnerId, day, spec);
  throw Error('Timetable saving is not switched on in this preview. Sign in as a parent to add lessons to the timetable.');
}
const sentence = (res, who, dayLong) => res?.duplicate ? `That is already on ${who}’s ${dayLong} timetable.`
  : res?.queued ? `Added to ${who}’s ${dayLong} timetable. It appears when you first open their Routine Studio week.`
    : `Added to ${who}’s ${dayLong} timetable.`;

/* ---------- actions (called from app.js click, change and input handlers) ---------- */

export async function act(name, value, host = {}) {
  const L = ui.lib, S = ui.skills;
  const redraw = () => host.render?.();
  switch (name) {
    case 'gl-skill-tier': if (SENSORY_TIERS.includes(value)) S.tier = value; return redraw();
    case 'gl-skill-more': S.limit = (S.limit || SKILLS_PAGE) + SKILLS_PAGE; return redraw();
    case 'gl-lib-tab': Object.assign(L, { tab: String(value || 'sen'), strand: 'All', year: 0, q: '', limit: 0, msg: '' }); return redraw();
    case 'gl-lib-day': if (DAYS.some(d => d.id === value)) { L.day = value; L.msg = ''; } return redraw();
    case 'gl-skills-tab': return host.skillsTab?.();
    case 'gl-practice-open': { const [kind, id] = String(value || '').split('|'); return host.openPractice?.(kind, id); }
    case 'gl-lib-more': L.limit = (L.limit || LIB_PAGE) + LIB_PAGE; return redraw();
    case 'gl-lib-add':
    case 'gl-lib-pack': {
      if (L.busy) return;
      const learner = host.learner?.() || {};
      const day = L.day || todayDay(), dayLong = DAYS.find(d => d.id === day).long, who = learner.name || 'this learner';
      let spec;
      if (name === 'gl-lib-pack') spec = { packId: String(value) };
      else {
        const r = (host.records?.() || []).find(x => x.id === value);
        if (!r) { L.msg = 'That lesson is not in the library.'; return redraw(); }
        spec = { lessonId: r.id, title: r.title, subject: r.subject, kind: r.kind === 'sen' ? 'sen' : 'ks2' };
        if (r.kind === 'sen') spec.tier = (r.tiers && r.tiers[0]) || 'explore';
      }
      L.busy = true;
      try { L.msg = sentence(await addToTimetable(host, learner.id, day, spec), who, dayLong); }
      catch (err) { L.msg = `Could not add it: ${err?.message || 'please try again'}`; }
      L.busy = false;
      host.announce?.(L.msg);
      return redraw();
    }
    default: return undefined;
  }
}
/** <select data-gl-select="…"> changes. */
export function select(kind, value, host = {}) {
  if (kind === 'skills-strand') { ui.skills.strand = String(value || 'All'); ui.skills.limit = 0; }
  else if (kind === 'lib-strand') { ui.lib.strand = String(value || 'All'); ui.lib.limit = 0; }
  else if (kind === 'lib-year') { ui.lib.year = Number(value) || 0; ui.lib.limit = 0; }
  host.render?.();
}
/** <input data-gl-input="skills|lib"> typing. Keeps the caret where it was. */
export function input(el, host = {}) {
  const kind = el.dataset.glInput, pos = el.selectionStart;
  if (kind === 'skills') { ui.skills.q = el.value; ui.skills.limit = 0; }
  else if (kind === 'lib') { ui.lib.q = el.value; ui.lib.limit = 0; }
  host.render?.();
  const field = globalThis.document?.querySelector(`[data-gl-input="${kind}"]`);
  field?.focus({ preventScroll: true });
  try { field?.setSelectionRange(pos, pos); } catch { /* not a text field */ }
}

const GsLibrary = { CHILD_LABEL, PARENT_LABEL, ART, DAYS, getState, resetState, nextInList, orderedTimesTables, skillsHtml, practiceHtml, libraryTabs, libraryHtml, addToTimetable, act, select, input };
if (typeof window !== 'undefined') window.GsLibrary = GsLibrary;
export default GsLibrary;
