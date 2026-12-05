// My Learning: the simple "pick a subject, pick a year, open a lesson" flow for parents and teachers.
// Markup only. app.js owns rendering, the learner and the lesson viewer; this file owns what the picker shows
// and which subject, year and page the parent was last on. Loaded by sen-week.js, sets window.LearningPicker.
import {SUBJECTS, YEARS, SENSORY_TIERS, strandsOf, filterLessons} from './lesson-catalogue.js';

export const PAGE = 12;
export const SEN_PAGE = 6;
const TONES = ['mint', 'blue', 'lavender', 'peach', 'cream', 'mint'];
const TIER_LABEL = {explore: 'Explore', build: 'Build', apply: 'Apply'};
const state = {subject: '', year: 0, limit: 0, browse: false, strand: 'All', restoredFor: null, sig: ''};

const esc0 = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

function readSaved(key) {
  try {
    const v = key && globalThis.localStorage ? JSON.parse(globalThis.localStorage.getItem(key) || 'null') : null;
    return {subject: typeof v?.subject === 'string' ? v.subject : '', years: v?.years && typeof v.years === 'object' ? v.years : {}};
  } catch { return {subject: '', years: {}}; }
}
function writeSaved(key, patch) {
  if (!key) return;
  try {
    const next = {...readSaved(key), ...patch};
    globalThis.localStorage?.setItem(key, JSON.stringify(next));
  } catch { /* private mode: the picker still works, it just forgets */ }
}

export function getState() { return {...state}; }
export function resetState() { Object.assign(state, {subject: '', year: 0, limit: 0, browse: false, strand: 'All', restoredFor: null, sig: ''}); }

function summaryFor(ctx, id) { return (ctx.summary || []).find(s => s.id === id) || {count: 0, years: {}}; }

/** Work out the year to show: the one the parent chose, else the learner's own level, else the first year that has lessons. */
export function effectiveYear(ctx, subjectId) {
  const info = summaryFor(ctx, subjectId);
  const has = y => (info.years?.[y] || 0) > 0;
  const saved = readSaved(ctx.storageKey).years?.[subjectId];
  const level = Number(ctx.learner?.levels?.[subjectId]);
  for (const y of [state.year, Number(saved), level]) if (YEARS.includes(y) && has(y)) return y;
  return YEARS.find(has) || 0;
}

export function act(name, value, ctx = {}) {
  if (name === 'lp-subject') {
    const subject = SUBJECTS.find(s => s.id === value);
    if (!subject) return state;
    Object.assign(state, {subject: subject.id, year: 0, limit: 0, browse: false, strand: 'All', restoredFor: ctx.storageKey || ''});
    if (summaryFor(ctx, subject.id).count > 0) writeSaved(ctx.storageKey, {subject: subject.id});
  } else if (name === 'lp-year') {
    const y = Number(value);
    if (YEARS.includes(y)) {
      state.year = y; state.limit = 0;
      writeSaved(ctx.storageKey, {years: {...readSaved(ctx.storageKey).years, [state.subject]: y}});
    }
  } else if (name === 'lp-more') {
    state.limit = (state.limit || (state.subject === 'Everyday skills' ? SEN_PAGE : PAGE)) + (state.subject === 'Everyday skills' ? SEN_PAGE : PAGE);
  } else if (name === 'lp-browse') {
    state.browse = !state.browse; state.limit = 0;
  } else if (name === 'lp-all') {
    Object.assign(state, {subject: '', limit: 0, browse: false, restoredFor: ctx.storageKey || ''});
  } else if (name === 'lp-strand') {
    state.strand = String(value || 'All'); state.limit = 0;
  }
  return state;
}

function lessonCard(r, ctx) {
  const e = ctx.esc || esc0;
  if (r.kind === 'sen') {
    const tiers = (r.tiers.length ? r.tiers : SENSORY_TIERS).map(t => `<button type="button" class="sen-level sen-level-${t} lp-tier" data-action="open-sen" data-value="${e(`${r.id}|${t}||`)}" aria-label="${e(`${TIER_LABEL[t]}: ${r.title}`)}"><strong>${TIER_LABEL[t]}</strong></button>`).join('');
    return `<article class="sen-topic lp-lesson lp-sen"><div class="lp-sen-head"><span class="lp-emoji" aria-hidden="true">${e(r.emoji)}</span><div><h3>${e(r.title)}</h3><p>${e(r.topic)}</p></div></div><div class="lp-tiers">${tiers}</div></article>`;
  }
  const finished = ctx.done?.has(r.id);
  const meta = ctx.showSubject ? `${r.subject} · Year ${r.year} · ` : '';
  return `<button type="button" class="lp-lesson lp-ks2 ${finished ? 'is-done' : ''}" data-action="open-lesson" data-value="${e(r.id)}" aria-label="${e(`Open ${r.title}`)}"><span class="lp-num" aria-hidden="true">${finished ? '✓' : r.number}</span><span class="lp-main"><strong>${e(r.title)}</strong><small>${e(meta)}Lesson ${r.number}${finished ? ' · Finished' : ''}</small></span><span class="lp-go" aria-hidden="true">Open</span></button>`;
}

function moreButton(ctx, shown, total, step) {
  const left = total - shown;
  if (left <= 0) return '';
  return `<div class="lp-more"><button type="button" class="button secondary" data-action="lp-more" data-value="">Show ${Math.min(step, left)} more</button><span class="lp-count" role="status">Showing ${shown} of ${total}</span></div>`;
}

function tiles(ctx) {
  const e = ctx.esc || esc0;
  const name = ctx.learner?.name;
  const cards = SUBJECTS.map((s, i) => {
    const info = summaryFor(ctx, s.id);
    const soon = !info.count;
    const year = s.kind === 'ks2' ? effectiveYear(ctx, s.id) : 0;
    const count = s.kind === 'ks2' ? (soon ? 0 : (info.years?.[year] || 0)) : info.count;
    const eyebrow = soon ? 'COMING SOON' : s.kind === 'ks2' ? `YEAR ${year}` : 'ALL AGES';
    const line = soon ? 'Not ready yet. Tap to see what is planned.' : `${count} lesson${count === 1 ? '' : 's'} ready${s.kind === 'ks2' ? ' for this year' : ''}`;
    const pic = s.kind === 'ks2' && ctx.artwork ? ctx.artwork(s.slug, 'subject-art') : s.kind === 'sen' ? '<img class="subject-art" src="/art/my-skills.png" width="320" height="200" alt="" loading="lazy">' : `<span class="lp-emoji lp-big" aria-hidden="true">${e(s.emoji)}</span>`;
    return `<button type="button" class="subject-tile ${TONES[i % TONES.length]} ${soon ? 'is-soon' : ''}" ${s.kind === 'sen' ? 'data-action="learning-kind" data-value="My Skills"' : `data-action="lp-subject" data-value="${e(s.id)}"`}>${pic}<span class="eyebrow">${e(eyebrow)}</span><h2>${e(s.label)}</h2><p>${e(line)}</p><span class="subject-link">${soon ? 'See the plan' : 'Choose'} ›</span></button>`;
  }).join('');
  // Spelling opens the Spelling Centre (/spelling). Times Tables opens the existing Times Tables tab. Neither changes the remembered subject.
  const extra = `<a class="subject-tile gl-extra-tile ${TONES[SUBJECTS.length % TONES.length]}" href="/spelling"><img class="subject-art" src="/art/spelling.png" width="320" height="200" alt="" loading="lazy"><span class="eyebrow">PRACTISE &amp; TEST</span><h2>Spelling</h2><p>Practise your words, then try a spelling test.</p><span class="subject-link">Choose ›</span></a><button type="button" class="subject-tile gl-extra-tile ${TONES[(SUBJECTS.length + 1) % TONES.length]}" data-action="learning-kind" data-value="Times Tables"><img class="subject-art" src="/art/times-tables.png" width="320" height="200" alt="" loading="lazy"><span class="eyebrow">PRACTICE PACKS</span><h2>Times Tables</h2><p>Practise your times tables, one pack at a time.</p><span class="subject-link">Choose ›</span></button>`;
  return `<section class="lp-start"><h2 class="lp-q">What would you like to learn${name ? `, ${e(name)}` : ''}?</h2><p>Choose a subject. Next time we will open it for you.</p><div class="subject-grid lp-tiles">${cards}${extra}</div></section>`;
}

function comingSoon(ctx, subject) {
  const e = ctx.esc || esc0;
  const plan = (ctx.curriculum || []).find(c => new RegExp(subject.label, 'i').test(c.title) && /curriculum/i.test(c.title));
  const ready = SUBJECTS.filter(s => summaryFor(ctx, s.id).count > 0);
  const planLink = plan && ctx.contentUrl ? `<p><a class="button secondary" href="${e(ctx.contentUrl(plan.url))}" target="_blank" rel="noopener">See the ${e(subject.label)} plan</a></p>` : '';
  return `<div class="empty lp-soon"><span class="lp-emoji lp-big" aria-hidden="true">${e(subject.emoji)}</span><strong>${e(subject.label)} is coming soon</strong><p>We are still writing these lessons, so there is nothing to open yet. Nothing is wrong.</p>${planLink}<p>Try one of these today:</p><div class="button-row">${ready.map(s => `<button type="button" class="button primary" data-action="lp-subject" data-value="${e(s.id)}">${e(s.emoji)} ${e(s.label)}</button>`).join('')}</div></div>`;
}

function searchBox(ctx, label, hint) {
  const e = ctx.esc || esc0;
  return `<label class="search lp-search">${e(label)}<input id="search" type="search" placeholder="${e(hint)}" value="${e(ctx.search || '')}" autocomplete="off"></label>`;
}

function topBar(ctx, subject, extra) {
  const e = ctx.esc || esc0;
  return `<div class="lp-bar"><button type="button" class="button secondary" data-action="lp-all" data-value="">‹ All subjects</button><h2 class="lp-title"><span aria-hidden="true">${e(subject.emoji)}</span> ${e(subject.label)}</h2>${extra || ''}</div>`;
}

function schoolSubject(ctx, subject) {
  const e = ctx.esc || esc0;
  const info = summaryFor(ctx, subject.id);
  const year = effectiveYear(ctx, subject.id);
  const q = (ctx.search || '').trim();
  const pills = `<div class="lp-years" role="group" aria-label="Choose a year">${YEARS.filter(y => info.years?.[y]).map(y => `<button type="button" class="button ${y === year && !q ? 'primary' : 'secondary'}" aria-pressed="${y === year && !q}" data-action="lp-year" data-value="${y}">Year ${y}<small> · ${info.years[y]}</small></button>`).join('')}</div>`;
  const all = filterLessons(ctx.records, {subject: subject.id, year, q});
  const lessons = q ? all : all.slice();
  let body;
  if (q) {
    const shown = lessons.slice(0, state.limit || PAGE);
    body = `<h3 class="lp-h">${lessons.length} match${lessons.length === 1 ? '' : 'es'} for “${e(q)}” in ${e(subject.label)}</h3>${lessons.length ? `<div class="lp-list">${shown.map(r => lessonCard(r, {...ctx, showSubject: false})).join('')}</div>${moreButton(ctx, shown.length, lessons.length, PAGE)}` : '<div class="empty"><strong>Nothing matches</strong><p>Try a shorter word, or clear the search.</p></div>'}`;
  } else if (!state.browse) {
    const next = lessons.filter(r => !ctx.done?.has(r.id)).slice(0, 3);
    body = `<h3 class="lp-h">Up next in Year ${year}</h3>${next.length ? `<div class="lp-list">${next.map(r => lessonCard(r, ctx)).join('')}</div>` : '<div class="empty"><strong>All finished in this year</strong><p>Choose another year, or open any lesson again.</p></div>'}<div class="lp-more"><button type="button" class="button secondary" data-action="lp-browse" data-value="">Show all ${lessons.length} lessons</button></div>`;
  } else {
    const shown = lessons.slice(0, state.limit || PAGE);
    body = `<h3 class="lp-h">All Year ${year} lessons</h3><div class="lp-list">${shown.map(r => lessonCard(r, ctx)).join('')}</div>${moreButton(ctx, shown.length, lessons.length, PAGE)}<div class="lp-more"><button type="button" class="button subtle" data-action="lp-browse" data-value="">Back to up next</button></div>`;
  }
  return `<section class="lp-subject">${topBar(ctx, subject)}<div class="lp-steps"><div class="lp-col"><p class="lp-step"><b>1</b> Choose a year</p>${pills}</div><div class="lp-col"><p class="lp-step"><b>2</b> Pick a lesson, or search</p>${searchBox(ctx, 'Find a lesson', 'A word or a lesson number')}</div></div>${body}</section>`;
}

function everydaySubject(ctx, subject) {
  const e = ctx.esc || esc0;
  const own = filterLessons(ctx.records, {subject: subject.id});
  const strands = strandsOf(own);
  if (!strands.includes(state.strand)) state.strand = 'All';
  const q = (ctx.search || '').trim();
  const list = filterLessons(ctx.records, {subject: subject.id, strand: state.strand, q});
  const shown = list.slice(0, state.limit || SEN_PAGE);
  const dd = `<label class="lp-field">Topic area<select id="lp-strand"><option value="All" ${state.strand === 'All' ? 'selected' : ''}>All topic areas (${own.length})</option>${strands.map(s => `<option value="${e(s)}" ${state.strand === s ? 'selected' : ''}>${e(s)} (${own.filter(r => r.strand === s).length})</option>`).join('')}</select></label>`;
  const body = list.length
    ? `<div class="sen-topics lp-grid">${shown.map(r => lessonCard(r, ctx)).join('')}</div>${moreButton(ctx, shown.length, list.length, SEN_PAGE)}`
    : '<div class="empty"><strong>Nothing matches</strong><p>Try a shorter word, or choose All topic areas.</p></div>';
  return `<section class="lp-subject">${topBar(ctx, subject)}<div class="lp-steps"><div class="lp-col"><p class="lp-step"><b>1</b> Choose a topic area</p>${dd}</div><div class="lp-col"><p class="lp-step"><b>2</b> Pick a lesson, or search</p>${searchBox(ctx, 'Find a lesson', 'Try hands, numbers, feelings')}</div></div><p class="lp-hint">Explore is sensory. Build is with help. Apply is having a go.</p>${body}</section>`;
}

function searchAll(ctx) {
  const q = (ctx.search || '').trim();
  const list = filterLessons(ctx.records, {q});
  const shown = list.slice(0, state.limit || PAGE);
  return `<h3 class="lp-h">${list.length} match${list.length === 1 ? '' : 'es'} for “${(ctx.esc || esc0)(q)}”</h3>${list.length ? `<div class="lp-list">${shown.map(r => lessonCard(r, {...ctx, showSubject: true})).join('')}</div>${moreButton(ctx, shown.length, list.length, PAGE)}` : '<div class="empty"><strong>Nothing matches</strong><p>Try a shorter word.</p></div>'}`;
}

/** The whole Lessons tab. ctx: {records, summary, learner, done:Set, search, storageKey, esc, artwork, curriculum, contentUrl} */
export function learningHtml(ctx) {
  const key = ctx.storageKey || '';
  if (state.restoredFor !== key) {
    const saved = readSaved(key);
    Object.assign(state, {subject: summaryFor(ctx, saved.subject).count > 0 ? saved.subject : '', year: 0, limit: 0, browse: false, strand: 'All', restoredFor: key});
  }
  const sig = `${state.subject}|${state.year}|${state.strand}|${ctx.search || ''}`;
  if (sig !== state.sig) { state.limit = 0; state.sig = sig; }
  const subject = SUBJECTS.find(s => s.id === state.subject);
  const e = ctx.esc || esc0;
  if (!(ctx.records || []).length) return '<div class="empty"><strong>No lessons yet</strong><p>The lesson files have not been added to this copy of the site.</p></div>';
  if (!subject) {
    const q = (ctx.search || '').trim();
    return `${tiles(ctx)}<div class="lp-find">${searchBox(ctx, 'Or search every subject', 'A word or a lesson number')}</div>${q ? searchAll(ctx) : ''}`;
  }
  if (summaryFor(ctx, subject.id).count === 0) return `<section class="lp-subject">${topBar(ctx, subject)}${comingSoon(ctx, subject)}</section>`;
  return subject.kind === 'sen' ? everydaySubject(ctx, subject) : schoolSubject(ctx, subject);
}

const LearningPicker = {PAGE, SEN_PAGE, getState, resetState, effectiveYear, act, learningHtml};
if (typeof window !== 'undefined') window.LearningPicker = LearningPicker;
export default LearningPicker;