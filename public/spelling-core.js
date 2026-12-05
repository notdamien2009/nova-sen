/* Spelling Centre: pure logic (no DOM). Word checking, test scoring, per-learner progress.
 * Everything here works on a plain learner profile object (an entry of profiles[] in the family workspace),
 * so it is easy to unit test and the same code can be used by My Progress and by a Golden Steps timetable step.
 *
 * Progress lives on the profile as profile.spelling:
 *   {version:1, list:'y1', current:{y1:'y1-3'}, sets:{'y1-1':{practised:2,tests:1,passed:true,best:{score:5,total:5},last:{score,total,at}}},
 *    needsPractice:['because'], history:[{type,list,set,score,total,at}], complete:{y1:true}}
 * and a factual event is added to profile.days[date].events (type 'spelling') so it also shows in the activity record.
 */
import {LISTS, listById, setById, wordIndex, defaultListFor, GROUPS, soundsOf, soundsLabel, SOURCE_NOTE, DEFAULT_LIST, placementWords, nextPlacementList, PLACEMENT_ORDER, PLACEMENT_PASS} from './spelling-lists.js';

export const PASS_MARK = 0.8;
export const COMPLETE_EVENT = 'nova:spelling-complete';
export const NEEDS_SET_ID = 'needs-practice';
const HISTORY_CAP = 50;
const NEEDS_CAP = 10;

export const normalise = s => String(s ?? '').trim().toLowerCase();

/** Letter-by-letter check. Never negative: `letters` marks which target letters the child already has in the right place. */
export function checkWord(target, typed) {
  const t = String(target ?? ''), a = normalise(typed), b = normalise(t);
  const letters = [...t].map((ch, i) => ({ch, ok: a[i] === b[i]}));
  return {correct: a.length > 0 && a === b, letters, rightCount: letters.filter(l => l.ok).length, total: letters.length, tooLong: a.length > b.length, tooShort: a.length < b.length};
}

/** Score a test: items are {word, typed}. */
export function scoreTest(items) {
  const results = (items || []).map(it => ({word: it.word, typed: String(it.typed ?? ''), correct: normalise(it.typed) === normalise(it.word) && normalise(it.typed) !== ''}));
  const total = results.length, score = results.filter(r => r.correct).length;
  const percent = total ? Math.round((score / total) * 100) : 0;
  return {score, total, percent, passed: total > 0 && score / total >= PASS_MARK, missed: results.filter(r => !r.correct).map(r => r.word), results};
}

export const resultLine = (score, total) => `You got ${score} of ${total}`;

/** Gentle teddy message. Always encouraging, never negative. */
export function teddyMessage(kind, n = 0) {
  const pick = a => a[n % a.length];
  switch (kind) {
    case 'right': return pick(['Brilliant! You spelled it!', 'Lovely spelling!', 'Yes! That is it!', 'Well done, super speller!']);
    case 'close': return pick(['Nearly there! The letters with a line under them are already right.', 'Good try! Look at the word and have another go.', 'You are getting close. Have another go when you are ready.']);
    case 'again': return pick(['No rush. Take your time.', 'Have another look, then try again.']);
    case 'done': return pick(['You finished the whole set. Well done!', 'All done. Teddy is proud of you!']);
    case 'test-high': return 'Fantastic spelling today!';
    case 'test-mid': return 'Good work. Let\u2019s practise a few words together.';
    default: return 'Thank you for trying. Practising a little each day helps.';
  }
}

const iso = () => new Date().toISOString();
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Make sure profile.spelling exists and is well formed. Returns it. */
const LEGACY_SET = {'starter-1': 'p1-1', 'starter-2': 'p1-2', 'starter-3': 'p1-3'};
/** Move old Starter lists onto Level 1. School year lists already in use are left as they are. */
export function migrateSpelling(s) {
  if (!s || typeof s !== 'object') return s;
  if (s.list === 'starter') s.list = DEFAULT_LIST;
  if (s.current && typeof s.current === 'object' && s.current.starter) {
    const mapped = LEGACY_SET[s.current.starter] || 'p1-1';
    if (!s.current.p1) s.current.p1 = mapped;
    delete s.current.starter;
    if (s.list === 'starter' || !s.list) s.list = DEFAULT_LIST;
  }
  if (!listById(s.list)) s.list = defaultListFor();
  return s;
}

export function ensure(profile) {
  const s = profile.spelling && typeof profile.spelling === 'object' && !Array.isArray(profile.spelling) ? profile.spelling : {};
  s.version = 1;
  if (!s.current || typeof s.current !== 'object') s.current = {};
  if (!s.sets || typeof s.sets !== 'object') s.sets = {};
  if (!Array.isArray(s.needsPractice)) s.needsPractice = [];
  if (!Array.isArray(s.history)) s.history = [];
  if (!s.complete || typeof s.complete !== 'object') s.complete = {};
  migrateSpelling(s);
  if (!listById(s.list)) s.list = defaultListFor(profile);
  profile.spelling = s;
  return s;
}

export const activeListId = profile => ensure(profile).list;
export function setActiveList(profile, listId) { const l = listById(listId); if (!l) return false; ensure(profile).list = l.id; return true; }

/** The learner's current set in a list: remembered one, else the first set not yet passed, else the first. */
export function currentSet(profile, listId) {
  const s = ensure(profile), list = listById(listId || s.list);
  if (!list) return null;
  const remembered = list.sets.find(x => x.id === s.current[list.id]);
  if (remembered) return remembered;
  return list.sets.find(x => !s.sets[x.id]?.passed) || list.sets[0];
}
export function setCurrentSet(profile, setId) {
  const set = setById(setId); if (!set) return false;
  const s = ensure(profile); s.current[set.listId] = set.id; s.list = set.listId; return true;
}
export function nextSetOf(set) {
  const list = listById(set?.listId); if (!list) return null;
  const i = list.sets.findIndex(x => x.id === set.id);
  return i >= 0 && i < list.sets.length - 1 ? list.sets[i + 1] : null;
}

/** The "needs practice" set: words missed in tests, up to 10 at a time (null when empty). */
export function needsPracticeSet(profile) {
  const s = ensure(profile), idx = wordIndex();
  const words = s.needsPractice.slice(0, NEEDS_CAP).map(w => idx.get(normalise(w)) || {w});
  return words.length ? {id: NEEDS_SET_ID, name: 'Words to practise', listId: s.list, words} : null;
}
export function resolveSet(profile, setId) { return setId === NEEDS_SET_ID ? needsPracticeSet(profile) : setById(setId); }

function logEvent(profile, ev) {
  const k = dayKey();
  profile.days = profile.days && typeof profile.days === 'object' ? profile.days : {};
  const d = profile.days[k] || (profile.days[k] = {plan: [], planned: false, events: [], diary: null, stopped: false});
  if (!Array.isArray(d.events)) d.events = [];
  const id = globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
  const full = {id, type: 'spelling', status: 'finished', at: iso(), ...ev};
  d.events.push(full);
  return full;
}
const label = set => {
  if (set.id === NEEDS_SET_ID) return 'Words to practise';
  const l = listById(set.listId);
  return `${l ? l.short : 'Spelling'} · ${set.name}`;
};
const detail = (profile, mode, set, extra) => ({
  learnerId: profile.id, mode, listId: set.listId, setId: set.id, setName: label(set), at: iso(), ...extra,
});

/** Practice finished for a set. `masteredWords` are words the child spelled correctly during practice. */
export function recordPractice(profile, set, {masteredWords = [], firstTry = 0} = {}) {
  const s = ensure(profile);
  const rec = s.sets[set.id] || (s.sets[set.id] = {practised: 0, tests: 0, passed: false});
  rec.practised = (rec.practised || 0) + 1;
  rec.lastPractice = iso();
  const done = new Set(masteredWords.map(normalise));
  s.needsPractice = s.needsPractice.filter(w => !done.has(normalise(w)));
  s.history.push({type: 'practice', list: set.listId, set: set.id, score: firstTry, total: set.words.length, at: iso()});
  s.history = s.history.slice(-HISTORY_CAP);
  const next = nextSetOf(set);
  const ev = logEvent(profile, {title: `Spelling practice: ${label(set)}`, itemId: `spelling:${set.id}`, mode: 'practice', setId: set.id, listId: set.listId, score: firstTry, total: set.words.length});
  return {event: ev, detail: detail(profile, 'practice', set, {score: firstTry, total: set.words.length, passed: null, nextSetId: (currentSet(profile, set.listId)?.id) || next?.id || null})};
}

/** Test finished. Passing the learner's current set moves on to the next set in order; otherwise the same set stays. */
export function recordTest(profile, set, result) {
  const s = ensure(profile);
  const rec = s.sets[set.id] || (s.sets[set.id] = {practised: 0, tests: 0, passed: false});
  rec.tests = (rec.tests || 0) + 1;
  rec.last = {score: result.score, total: result.total, at: iso()};
  if (!rec.best || result.score / (result.total || 1) >= rec.best.score / (rec.best.total || 1)) rec.best = {score: result.score, total: result.total};
  if (result.passed) rec.passed = true;
  const correct = new Set(result.results.filter(r => r.correct).map(r => normalise(r.word)));
  const kept = s.needsPractice.filter(w => !correct.has(normalise(w)));
  for (const w of result.missed) if (!kept.some(k => normalise(k) === normalise(w))) kept.push(w);
  s.needsPractice = kept;
  s.history.push({type: 'test', list: set.listId, set: set.id, score: result.score, total: result.total, at: iso()});
  s.history = s.history.slice(-HISTORY_CAP);
  let advanced = false, nextSetId = null;
  if (set.id !== NEEDS_SET_ID) {
    const list = listById(set.listId), cur = currentSet(profile, set.listId);
    if (result.passed && cur && cur.id === set.id) {
      const nx = nextSetOf(set);
      if (nx) { s.current[list.id] = nx.id; advanced = true; nextSetId = nx.id; }
      else { s.complete[list.id] = true; s.current[list.id] = set.id; }
    } else { s.current[list.id] = cur ? cur.id : set.id; nextSetId = s.current[list.id]; }
  }
  const ev = logEvent(profile, {title: `Spelling test: ${label(set)}`, itemId: `spelling:${set.id}`, mode: 'test', setId: set.id, listId: set.listId, score: result.score, total: result.total, passed: !!result.passed});
  return {advanced, nextSetId, event: ev, detail: detail(profile, 'test', set, {score: result.score, total: result.total, passed: !!result.passed, advanced, nextSetId, missed: result.missed})};
}

/** Small read-only summary for the timetable and My Progress. */
export function summary(profile) {
  const s = ensure(profile), list = listById(s.list), cur = currentSet(profile, s.list);
  const passed = list.sets.filter(x => s.sets[x.id]?.passed).length;
  const tests = s.history.filter(h => h.type === 'test'), practices = s.history.filter(h => h.type === 'practice');
  return {
    listId: list.id, listName: list.name, listShort: list.short, setId: cur.id, setName: cur.name, setNumber: list.sets.findIndex(x => x.id === cur.id) + 1,
    setCount: list.sets.length, setsPassed: passed, finished: !!s.complete[list.id], needsPractice: s.needsPractice.length,
    practiceCount: practices.length, testCount: tests.length, lastTests: tests.slice(-5).reverse(), lastTest: tests[tests.length - 1] || null,
  };
}

/** The timetable hook. A Golden Steps step "Spelling" calls this to know what to open for a learner. */
export function nextForTimetable(profile, mode = 'practice') {
  const sm = summary(profile), m = mode === 'test' ? 'test' : 'practice';
  return {listId: sm.listId, setId: sm.setId, label: `Spelling: ${sm.listShort} · ${sm.setName}`, mode: m, url: spellingUrl(m), completeEvent: COMPLETE_EVENT, summary: sm};
}
export function spellingUrl(mode = 'practice', opts = {}) {
  const q = new URLSearchParams();
  q.set('mode', mode === 'test' ? 'test' : 'practice');
  if (opts.list) q.set('list', opts.list);
  if (opts.set) q.set('set', opts.set);
  if (opts.words) q.set('words', 'needs');
  if (opts.return) q.set('return', opts.return);
  return '/spelling?' + q.toString();
}

const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
/** My Progress section (HTML string). Uses the site's own panel / stat classes. Factual, no rankings. */
export function progressHtml(profile) {
  const s = ensure(profile);
  if (!s.history.length) return `<section class="section" id="spelling-progress"><div class="section-head"><div><h2>Spelling</h2><p>Your Spelling Centre practice and tests will show here.</p></div></div><div class="panel"><a class="button primary" href="/spelling">Open the Spelling Centre</a></div></section>`;
  const sm = summary(profile);
  const rows = sm.lastTests.map(t => `<div class="compact-row"><div><strong>${e(resultLine(t.score, t.total))}</strong><p>${e((setById(t.set) ? `${listById(t.list)?.short || ''} · ${setById(t.set).name}` : 'Words to practise'))} · ${e(new Date(t.at).toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric'}))}</p></div></div>`).join('');
  return `<section class="section" id="spelling-progress"><div class="section-head"><div><h2>Spelling</h2><p>${e(sm.listName)} · now on ${e(sm.setName)} (${sm.setNumber} of ${sm.setCount}). ${sm.setsPassed} ${sm.setsPassed === 1 ? 'set' : 'sets'} finished.</p></div></div><div class="stat-grid"><div class="panel"><span>Practice rounds</span><strong>${sm.practiceCount}</strong></div><div class="panel"><span>Tests taken</span><strong>${sm.testCount}</strong></div><div class="panel"><span>Words to practise</span><strong>${sm.needsPractice}</strong></div></div>${rows ? `<div class="panel">${rows}</div>` : ''}<div class="button-row"><a class="button primary" href="/spelling">Open the Spelling Centre</a></div></section>`;
}
export {LISTS, listById, setById, defaultListFor, GROUPS, soundsOf, soundsLabel, SOURCE_NOTE, DEFAULT_LIST, placementWords, nextPlacementList, PLACEMENT_ORDER, PLACEMENT_PASS};