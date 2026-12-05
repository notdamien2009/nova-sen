/* Spelling Centre page: Practice (Look, Say, Cover, Write, Check) and Test.
 * Word lists: spelling-lists.js. Logic and per-learner progress: spelling-core.js.
 * URL: /spelling                      the Spelling Centre home
 *      /spelling?mode=practice        practise the learner's next set straight away (used by a timetable step)
 *      /spelling?mode=test            test the learner's current set straight away
 *      optional: &list=y2  &set=y2-3  &words=needs  &return=/my-day
 * When a practice round or test finishes, the page fires the window event "nova:spelling-complete"
 * (also posted to window.opener / window.parent) with {learnerId, mode, listId, setId, setName, score, total, passed, advanced, nextSetId, at}.
 */
import * as C from './spelling-core.js';
import {wordIndex} from './spelling-lists.js';

const A = window.NovaAccount;
const $ = s => document.querySelector(s);
const root = $('#spelling-app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const say = t => { const a = $('#sp-announce'); if (a) a.textContent = t; };

/* ---------- storage: the active learner's profile in the family workspace ---------- */
const famKey = () => A.key('nova-sen:family:v2');
function loadState() {
  try { const s = JSON.parse(localStorage.getItem(famKey()) || 'null'); if (s?.version === 2 && Array.isArray(s.profiles) && s.profiles.length) return s; } catch { /* fall through */ }
  return null;
}
const activeOf = st => st.profiles.find(p => p.id === st.active) || st.profiles[0];
let saveProblem = false;
/** Re-read the workspace, change the active learner, write it back. Returns whatever the change returns. */
function persist(change) {
  const st = loadState();
  if (!st) { saveProblem = true; return null; }
  const out = change(activeOf(st));
  try { localStorage.setItem(famKey(), JSON.stringify(st)); A.sync?.mark?.(); saveProblem = false; } catch { saveProblem = true; }
  return out;
}
const learner = () => { const st = loadState(); return st ? activeOf(st) : {id: 'guest', name: 'Learner', levels: {}, days: {}}; };

/* ---------- display preferences (same data attributes as the rest of the site) ---------- */
function applyPrefs() {
  const p = learner(), de = document.documentElement;
  de.dataset.experience = ['explore', 'calm', 'focus'].includes(p.experience) ? p.experience : 'explore';
  de.dataset.theme = ['cream', 'white', 'dark', 'contrast'].includes(p.theme) ? p.theme : 'cream';
  de.dataset.spacing = p.spacing ? 'on' : 'off';
  const reduce = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  de.dataset.motion = !['calm', 'focus'].includes(p.experience) && p.motion === true && !reduce ? 'on' : 'off';
  de.style.setProperty('--scale', String((p.font || 100) / 100));
}

/* ---------- speech (only when the child presses a Hear button) ---------- */
const canSpeak = () => 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function';
function speak(text, rate = 0.7) {
  if (!canSpeak() || !text) return false;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-GB'; u.rate = rate;
    const voices = speechSynthesis.getVoices?.() || [];
    const v = voices.find(x => x.lang === 'en-GB') || voices.find(x => /^en[-_]GB/i.test(x.lang)) || voices.find(x => /^en/i.test(x.lang));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
    return true;
  } catch { return false; }
}

/* ---------- completion event ---------- */
function announceComplete(detail) {
  try { window.dispatchEvent(new CustomEvent(C.COMPLETE_EVENT, {detail})); } catch { /* old browser */ }
  for (const target of [window.opener, window.parent !== window ? window.parent : null]) {
    try { target?.postMessage({type: C.COMPLETE_EVENT, detail}, location.origin); } catch { /* cross-origin or closed */ }
  }
}

/* ---------- state ---------- */
const params = new URLSearchParams(location.search);
const safeReturn = r => { r = String(r || ''); return r[0] === '/' && r[1] !== '/' && !/[\\\u0000-\u001f]/.test(r) && r.length < 300 ? r : ''; };
const returnTo = safeReturn(params.get('return'));
let ui = {view: 'home'};
const pref = {kbd: false};
let peekTimer = null;

/* ---------- small view helpers ---------- */
const teddy = () => `<img src="/art/teddy-mascot.svg" alt="" width="72" height="72">`;
const stepNames = ['Look', 'Say', 'Cover', 'Write', 'Check'];
const stepIds = ['look', 'say', 'cover', 'write', 'check'];

function backLinks() {
  return `<div class="sp-back">${returnTo ? `<a class="button secondary" href="${esc(returnTo)}">Back to my routine</a>` : ''}${ui.view === 'home' ? '' : '<button type="button" class="button secondary" data-act="home">Spelling Centre home</button>'}</div>`;
}
function hearButtons(word, {sentence = false} = {}) {
  if (canSpeak()) return `<button type="button" class="button primary" data-act="hear" aria-label="Hear the word">🔊 Hear the word</button>${sentence ? `<button type="button" class="button secondary" data-act="hear-sentence">Hear it in a sentence</button>` : ''}`;
  return `<button type="button" class="button secondary" data-act="peek">👀 Show me the word</button>`;
}
function kbdHtml(letters) {
  const row = (letters || 'abcdefghijklmnopqrstuvwxyz'.split('')).map(l => `<button type="button" class="sp-key" data-act="key" data-key="${esc(l)}" aria-label="${esc(l)}">${esc(l)}</button>`).join('');
  return `<div class="sp-kbd" role="group" aria-label="Letter keyboard">${row}${letters ? '' : '<button type="button" class="sp-key sp-wide" data-act="key" data-key="\'" aria-label="apostrophe">\'</button>'}<button type="button" class="sp-key sp-wide" data-act="back-key" aria-label="Delete last letter">⌫ Delete</button></div>`;
}
const inputHtml = (value, kbdOn) => `<input id="sp-input" class="sp-input" type="text" value="${esc(value)}" ${kbdOn ? 'inputmode="none"' : ''} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="30" aria-label="Type the word here" data-autofocus>`;

/* ---------- views ---------- */
function homeView() {
  const p = learner(), sp = C.ensure(p), sm = C.summary(p), list = C.listById(sp.list), cur = C.currentSet(p, sp.list);
  const needs = C.needsPracticeSet(p);
  const dots = list.sets.map((s, i) => `<li class="sp-dot" data-state="${sp.sets[s.id]?.passed ? 'done' : s.id === cur.id ? 'now' : 'todo'}" aria-label="Set ${i + 1}${sp.sets[s.id]?.passed ? ', finished' : s.id === cur.id ? ', your set now' : ''}">${sp.sets[s.id]?.passed ? '✓ ' : ''}${i + 1}</li>`).join('');
  const listOpts = C.LISTS.map(l => `<option value="${esc(l.id)}" ${l.id === list.id ? 'selected' : ''}>${esc(l.name)}</option>`).join('');
  const setOpts = list.sets.map((s, i) => `<option value="${esc(s.id)}" ${s.id === cur.id ? 'selected' : ''}>${esc(s.name)} (${s.words.length} words)${sp.sets[s.id]?.passed ? ' ✓' : ''}</option>`).join('');
  return `<div class="sp-wrap">
  <section class="sp-hero"><img src="/art/spelling.png" alt="" width="150" height="150"><div><span class="eyebrow">SPELLING CENTRE</span><h1>Hello ${esc(p.name || 'there')}!</h1><p>Practise your words, then try a test. Take your time.</p></div></section>
  ${saveProblem ? '<div class="sp-card"><p>Your results could not be saved on this device. You can still practise.</p></div>' : ''}
  <section class="sp-card" aria-labelledby="sp-now"><h2 id="sp-now">${esc(sm.listShort)} · ${esc(cur.name)} <span class="sp-note">(set ${sm.setNumber} of ${sm.setCount})</span></h2>
    <ul class="sp-chips" aria-label="Words in this set">${cur.words.map(w => `<li class="sp-chip">${esc(w.w)}</li>`).join('')}</ul>
    <div class="sp-grid" style="margin-top:16px"><button type="button" class="sp-mode sp-primary" data-act="start-practice"><strong>Practice</strong><span>Look, say, cover, write, check.</span></button><button type="button" class="sp-mode" data-act="start-test"><strong>Test</strong><span>Hear each word and type it. You see your score at the end.</span></button></div>
    <ol class="sp-dots" aria-label="Sets in this list">${dots}</ol>
    ${sm.finished ? '<p class="sp-note">You have finished every set in this list. Well done! You can keep practising any time.</p>' : ''}
  </section>
  ${needs ? `<section class="sp-card" aria-labelledby="sp-needs"><h2 id="sp-needs">Words to practise</h2><ul class="sp-list">${needs.words.map(w => `<li>${esc(w.w)}</li>`).join('')}</ul><div class="sp-actions" style="margin-top:14px"><button type="button" class="button primary" data-act="practise-needs">Practise these</button><button type="button" class="button secondary" data-act="test-needs">Test these</button></div></section>` : ''}
  <details class="sp-settings" ${ui.settingsOpen ? 'open' : ''}><summary>Choose a word list (for grown-ups)</summary>
    <label>Word list<select id="sp-list">${listOpts}</select></label>
    <label>Set to work on<select id="sp-set">${setOpts}</select></label>
    <p class="sp-note">${esc(list.blurb)} When a test is passed (${Math.round(C.PASS_MARK * 100)}% or more) the next set comes up by itself. Otherwise the same set stays.${ui.saved ? ' <strong>Saved.</strong>' : ''}</p>
  </details>
  <p class="sp-note">Word lists: National curriculum in England, English Appendix 1: Spelling (DfE), Open Government Licence v3.0.</p>
  ${backLinks()}
  </div>`;
}

function practiceView() {
  const u = ui, w = u.queue[u.i], si = stepIds.indexOf(u.step);
  const chips = `<ol class="sp-steps" aria-label="Practice steps">${stepNames.map((n, i) => `<li ${i === si ? 'aria-current="step"' : ''} data-done="${i < si}">${i + 1}. ${n}</li>`).join('')}</ol>`;
  const meta = `<div class="sp-meta"><span>${esc(C.listById(u.set.listId)?.short || 'Spelling')} · ${esc(u.set.name)}</span><span>Word ${Math.min(u.i + 1, u.queue.length)} of ${u.queue.length}</span></div>`;
  const bubble = msg => `<div class="sp-bubble">${teddy('learning')}<p>${esc(msg)}</p></div>`;
  let body = '';
  if (u.step === 'look') {
    body = `${bubble('Look carefully at the word.')}<div class="sp-word" lang="en-GB">${esc(w.w)}</div><div class="sp-actions">${hearButtons(w.w)}<button type="button" class="button primary" data-act="next-step" data-autofocus>I have looked</button></div>`;
  } else if (u.step === 'say') {
    body = `${bubble('Say the word out loud.')}<div class="sp-word" lang="en-GB">${esc(w.w)}</div><div class="sp-actions">${hearButtons(w.w)}<button type="button" class="button primary" data-act="next-step" data-autofocus>I said it</button></div>`;
  } else if (u.step === 'cover') {
    body = `${bubble('The word is covered. Can you see it in your head?')}<div class="sp-covered" aria-label="The word is covered">${[...w.w].map(() => '<i></i>').join('')}</div><div class="sp-actions"><button type="button" class="button secondary" data-act="look-again">Look again</button><button type="button" class="button primary" data-act="next-step" data-autofocus>Ready to write</button></div>`;
  } else if (u.step === 'write') {
    const hint = u.hint === 1 ? `<p class="sp-hint">It starts with “${esc(w.w[0])}”.</p>` : '';
    const tiles = u.hint >= 2 ? `<p class="sp-hint">Tap the letters to help you:</p>${kbdHtml(tilesFor(w.w))}` : '';
    body = `${bubble(u.attempts ? C.teddyMessage('again', u.attempts) : 'Type the word. Take your time.')}<div class="sp-actions">${hearButtons(w.w)}</div>${peekHtml(w.w)}${inputHtml(u.typed, pref.kbd)}${hint}${tiles}${pref.kbd && u.hint < 2 ? kbdHtml() : ''}<div class="sp-actions"><button type="button" class="button primary" data-act="check">Check</button><button type="button" class="button secondary" data-act="hint">${u.hint === 0 ? 'Give me a hint' : u.hint === 1 ? 'More help' : 'Hint shown'}</button><button type="button" class="button subtle" data-act="kbd-toggle" aria-pressed="${pref.kbd}">${pref.kbd ? 'Hide letter keyboard' : 'Letter keyboard'}</button></div>`;
  } else if (u.step === 'check') {
    const r = u.last;
    const letters = `<div class="sp-letters" role="img" aria-label="${esc(r.correct ? w.w + ', spelled right' : `${r.rightCount} of ${r.total} letters already in the right place in ${w.w}`)}">${r.letters.map(l => `<span class="sp-letter" data-ok="${l.ok}">${esc(l.ch)}</span>`).join('')}</div>`;
    if (r.correct) body = `${bubble(u.msg)}${letters}<div class="sp-actions"><button type="button" class="button primary" data-act="next-word" data-autofocus>${u.i + 1 >= u.queue.length ? 'Finish' : 'Next word'}</button></div>`;
    else body = `${bubble(u.msg)}${letters}${r.rightCount > 0 ? `<p class="sp-hint">${r.rightCount} of ${r.total} letters are already in the right place (the ones with a line under them).</p>` : ''}<div class="sp-actions"><button type="button" class="button primary" data-act="try-again" data-autofocus>Try again</button><button type="button" class="button secondary" data-act="look-again">Look at the word again</button><button type="button" class="button subtle" data-act="later">Come back to this word later</button></div>`;
  }
  return `<div class="sp-wrap"><section class="sp-card"><h1 class="sr">Spelling practice</h1>${meta}${chips}<div class="sp-stage">${body}</div></section>${backLinks()}</div>`;
}
const peekHtml = word => ui.peek ? `<div class="sp-word" lang="en-GB" aria-live="polite">${esc(word)}</div>` : '';
function tilesFor(word) {
  const l = [...word.toLowerCase()].filter(c => /[a-z']/.test(c));
  // stable, gentle shuffle: alphabetical so the order does not give the spelling away
  return [...new Set(l)].sort();
}

function testView() {
  const u = ui, w = u.words[u.i];
  const last = u.i + 1 >= u.words.length;
  return `<div class="sp-wrap"><section class="sp-card"><h1 class="sr">Spelling test</h1><div class="sp-meta"><span>Test · ${esc(C.listById(u.set.listId)?.short || 'Spelling')} · ${esc(u.set.name)}</span><span>Word ${u.i + 1} of ${u.words.length}</span></div>
  <div class="sp-stage"><div class="sp-bubble">${teddy('learning')}<p>${canSpeak() ? 'Press the button to hear the word, then type it.' : 'Press the button to see the word for a moment, then type it.'}</p></div>
  <div class="sp-actions">${hearButtons(w.w, {sentence: !!w.s && canSpeak()})}</div>${peekHtml(w.w)}${inputHtml(u.typed, pref.kbd)}${pref.kbd ? kbdHtml() : ''}
  <div class="sp-actions"><button type="button" class="button primary" data-act="test-next">${last ? 'Finish the test' : 'Next word'}</button><button type="button" class="button subtle" data-act="kbd-toggle" aria-pressed="${pref.kbd}">${pref.kbd ? 'Hide letter keyboard' : 'Letter keyboard'}</button></div></div></section>${backLinks()}</div>`;
}

function resultsView() {
  const u = ui, r = u.result, out = u.out || {};
  const msg = r.percent >= 80 ? C.teddyMessage('test-high') : r.percent >= 50 ? C.teddyMessage('test-mid') : C.teddyMessage('test-low');
  const nextSet = out.advanced ? C.setById(out.nextSetId) : null;
  return `<div class="sp-wrap"><section class="sp-card"><div class="sp-stage"><h1 class="sp-score">${esc(C.resultLine(r.score, r.total))}</h1><div class="sp-bubble">${teddy('learning')}<p>${esc(msg)}</p></div>
  ${r.missed.length ? `<h2>Words to practise again</h2><ul class="sp-list">${r.missed.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : '<p class="sp-hint">Every word was spelled right. Brilliant!</p>'}
  <div class="sp-actions">${r.missed.length ? '<button type="button" class="button primary" data-act="practise-missed" data-autofocus>Practise these</button>' : ''}${nextSet ? `<button type="button" class="button ${r.missed.length ? 'secondary' : 'primary'}" data-act="next-set" ${r.missed.length ? '' : 'data-autofocus'}>Next set: ${esc(nextSet.name)}</button>` : ''}<button type="button" class="button secondary" data-act="retry-test">Try the test again</button></div>
  ${r.passed && !nextSet && u.set.id !== C.NEEDS_SET_ID ? '<p class="sp-note">That was the last set in this list. Well done!</p>' : ''}
  ${!r.passed && u.set.id !== C.NEEDS_SET_ID ? '<p class="sp-note">Let\u2019s practise this set again, then try the test when you are ready.</p>' : ''}
  ${saveProblem ? '<p class="sp-note">Your results could not be saved on this device.</p>' : '<p class="sp-note">Saved to My Progress.</p>'}
  </div></section>${backLinks()}</div>`;
}

function practiceDoneView() {
  const u = ui;
  return `<div class="sp-wrap"><section class="sp-card"><div class="sp-stage"><h1 class="sp-score">Practice finished</h1><div class="sp-bubble">${teddy('learning')}<p>${esc(C.teddyMessage('done'))}</p></div>
  <p class="sp-hint">You spelled ${u.firstTry} of ${u.set.words.length} right on your first go.</p>
  <div class="sp-actions"><button type="button" class="button primary" data-act="start-test-set" data-autofocus>Take the test</button><button type="button" class="button secondary" data-act="practise-again">Practise again</button></div>
  ${saveProblem ? '<p class="sp-note">Your results could not be saved on this device.</p>' : '<p class="sp-note">Saved to My Progress.</p>'}</div></section>${backLinks()}</div>`;
}

/* ---------- render ---------- */
function render({focus = true} = {}) {
  applyPrefs();
  root.innerHTML = ({home: homeView, practice: practiceView, test: testView, results: resultsView, 'practice-done': practiceDoneView}[ui.view] || homeView)();
  if (focus) {
    const t = root.querySelector('[data-autofocus]') || root.querySelector('h1');
    if (t) { if (!t.matches('input,button,a,select,textarea')) t.setAttribute('tabindex', '-1'); t.focus({preventScroll: true}); }
  }
  const msg = ui.view === 'practice' && ui.step === 'check' ? ui.msg : '';
  if (msg) say(msg);
}

/* ---------- flows ---------- */
function startPractice(set) {
  if (!set || !set.words.length) { ui = {view: 'home'}; return render(); }
  ui = {view: 'practice', set, queue: set.words.map(w => ({...w})), i: 0, step: 'look', attempts: 0, typed: '', hint: 0, mastered: [], firstTry: 0, requeued: new Set(), last: null, msg: '', peek: false};
  render();
}
function startTest(set) {
  if (!set || !set.words.length) { ui = {view: 'home'}; return render(); }
  ui = {view: 'test', set, words: set.words.map(w => ({...w})), i: 0, typed: '', answers: [], peek: false};
  render();
}
function resetWord() { Object.assign(ui, {step: 'look', attempts: 0, typed: '', hint: 0, last: null, msg: '', peek: false}); }
function nextWord() {
  ui.i++;
  if (ui.i >= ui.queue.length) {
    const set = ui.set, mastered = ui.mastered, firstTry = ui.firstTry;
    const out = persist(p => C.recordPractice(p, set, {masteredWords: mastered, firstTry}));
    if (out) announceComplete(out.detail);
    ui = {view: 'practice-done', set, firstTry, out};
    return render();
  }
  resetWord(); render();
}
function finishTest() {
  const set = ui.set, result = C.scoreTest(ui.answers);
  const out = persist(p => C.recordTest(p, set, result));
  if (out) announceComplete(out.detail);
  ui = {view: 'results', set, result, out};
  render();
}
const missedSet = (result, listId) => { const idx = wordIndex(); return {id: C.NEEDS_SET_ID, name: 'Words to practise', listId, words: result.missed.map(w => idx.get(C.normalise(w)) || {w})}; };

function typedNow() { const i = $('#sp-input'); if (i) ui.typed = i.value; return ui.typed; }

root.addEventListener('input', e => { if (e.target.id === 'sp-input') ui.typed = e.target.value; });
root.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.target.id !== 'sp-input') return;
  e.preventDefault();
  act(ui.view === 'test' ? 'test-next' : 'check');
});
root.addEventListener('change', e => {
  if (e.target.id === 'sp-list') { persist(p => C.setActiveList(p, e.target.value)); ui.settingsOpen = true; ui.saved = true; render({focus: false}); $('#sp-list')?.focus(); }
  else if (e.target.id === 'sp-set') { persist(p => C.setCurrentSet(p, e.target.value)); ui.settingsOpen = true; ui.saved = true; render({focus: false}); $('#sp-set')?.focus(); }
});
root.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  act(b.dataset.act, b);
});

function act(name, el) {
  const p = learner();
  switch (name) {
    case 'hear': { const w = (ui.queue ? ui.queue[ui.i] : ui.words?.[ui.i]); if (w) speak(w.w, 0.7); break; }
    case 'hear-sentence': { const w = ui.words?.[ui.i]; if (w?.s) speak(w.s, 0.8); break; }
    case 'peek': {
      ui.peek = true; render({focus: false}); clearTimeout(peekTimer);
      peekTimer = setTimeout(() => { ui.peek = false; if (['practice', 'test'].includes(ui.view)) { const keep = ui.typed; render({focus: false}); ui.typed = keep; $('#sp-input') && ($('#sp-input').value = keep); } }, 3000);
      break;
    }
    case 'next-step': ui.step = stepIds[Math.min(stepIds.indexOf(ui.step) + 1, 3)]; render(); break;
    case 'look-again': Object.assign(ui, {step: 'look', typed: '', hint: 0, peek: false}); render(); break;
    case 'kbd-toggle': { typedNow(); pref.kbd = !pref.kbd; const keep = ui.typed; render({focus: false}); const i = $('#sp-input'); if (i) { i.value = keep; i.focus({preventScroll: true}); } break; }
    case 'key': { const i = $('#sp-input'); if (i) { i.value += el.dataset.key; ui.typed = i.value; } break; }
    case 'back-key': { const i = $('#sp-input'); if (i) { i.value = i.value.slice(0, -1); ui.typed = i.value; } break; }
    case 'hint': { typedNow(); ui.hint = Math.min(2, ui.hint + 1); const keep = ui.typed; render({focus: false}); const i = $('#sp-input'); if (i) { i.value = keep; i.focus({preventScroll: true}); } break; }
    case 'check': {
      const w = ui.queue[ui.i], typed = typedNow();
      if (!typed.trim()) { say('Type the word first, then press Check.'); $('#sp-input')?.focus(); break; }
      const r = C.checkWord(w.w, typed); ui.last = r; ui.step = 'check';
      if (r.correct) { if (ui.attempts === 0) ui.firstTry++; ui.mastered.push(w.w); ui.msg = C.teddyMessage('right', ui.i); }
      else { ui.attempts++; ui.msg = C.teddyMessage(r.rightCount > 0 ? 'close' : 'again', ui.attempts); }
      render(); break;
    }
    case 'try-again': Object.assign(ui, {step: 'write', typed: '', peek: false}); render(); break;
    case 'later': { const w = ui.queue[ui.i]; if (!ui.requeued.has(w.w)) { ui.requeued.add(w.w); ui.queue.push({...w}); } nextWord(); break; }
    case 'next-word': nextWord(); break;
    case 'test-next': {
      const w = ui.words[ui.i]; ui.answers.push({word: w.w, typed: typedNow()}); ui.i++; ui.typed = ''; ui.peek = false;
      if (ui.i >= ui.words.length) finishTest(); else render();
      break;
    }
    case 'start-practice': startPractice(C.currentSet(p)); break;
    case 'start-test': startTest(C.currentSet(p)); break;
    case 'start-test-set': startTest(ui.set); break;
    case 'practise-again': startPractice(ui.set); break;
    case 'practise-needs': startPractice(C.needsPracticeSet(p)); break;
    case 'test-needs': startTest(C.needsPracticeSet(p)); break;
    case 'practise-missed': startPractice(missedSet(ui.result, ui.set.listId)); break;
    case 'retry-test': startTest(ui.set.id === C.NEEDS_SET_ID ? C.needsPracticeSet(p) || ui.set : ui.set); break;
    case 'next-set': { const s = C.setById(ui.out?.nextSetId); if (s) startPractice(s); break; }
    case 'home': ui = {view: 'home'}; history.replaceState(null, '', '/spelling' + (returnTo ? '?return=' + encodeURIComponent(returnTo) : '')); render(); break;
  }
}

/* ---------- public API (for a Golden Steps timetable step "Spelling") ---------- */
window.NovaSpelling = {
  COMPLETE_EVENT: C.COMPLETE_EVENT,
  url: C.spellingUrl,
  /** What a timetable "Spelling" step should open for the active learner: {listId,setId,label,mode,url,completeEvent,summary}. */
  next: (mode = 'practice') => C.nextForTimetable(learner(), mode),
  summary: () => C.summary(learner()),
};

/* ---------- start ---------- */
async function start() {
  applyPrefs();
  const mode = params.get('mode');
  const p = learner();
  let set = null;
  if (params.get('set')) set = C.resolveSet(p, params.get('set'));
  if (!set && params.get('words') === 'needs') set = C.needsPracticeSet(p);
  if (!set && (mode === 'practice' || mode === 'test')) set = C.currentSet(p, C.listById(params.get('list')) ? params.get('list') : undefined);
  if (mode === 'practice' && set) startPractice(set);
  else if (mode === 'test' && set) startTest(set);
  else render({focus: false});
  if (canSpeak()) speechSynthesis.getVoices?.();
}
try {
  if (!A) location.replace('/sign-in?next=' + encodeURIComponent('/spelling' + location.search));
  else if (await A.require()) await start();
} catch (err) {
  root.innerHTML = '<div class="sp-wrap"><section class="sp-card"><h1>Spelling Centre</h1><p>The Spelling Centre could not open. Please reload the page.</p></section></div>';
  console.error(err);
}