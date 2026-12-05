from pathlib import Path
p = Path("public/spelling-centre.js")
t = p.read_text(encoding="utf-8")

def rep(old, new, label):
    global t
    n = t.count(old)
    if n != 1:
        raise SystemExit(f"{label}: found {n}")
    t = t.replace(old, new, 1)

rep("""function speak(text, rate = 0.7) {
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
}""", """function speak(text, rate = 0.7, {repeatShort = false} = {}) {
  if (!canSpeak() || !text) return false;
  try {
    speechSynthesis.cancel();
    const voices = speechSynthesis.getVoices?.() || [];
    const voice = voices.find(x => x.lang === 'en-GB') || voices.find(x => /^en[-_]GB/i.test(x.lang)) || voices.find(x => /^en/i.test(x.lang));
    const make = (t, r) => {
      const u = new SpeechSynthesisUtterance(t);
      u.lang = 'en-GB'; u.rate = r;
      if (voice) u.voice = voice;
      return u;
    };
    const short = !/\s/.test(String(text).trim()) && String(text).trim().length <= 3;
    const r = short ? Math.min(rate, 0.55) : rate;
    const first = make(text, r);
    speechSynthesis.speak(first);
    // Very short words are easy for a voice to swallow, so we say them a second time, a little slower.
    if (repeatShort && short) first.addEventListener('end', () => speechSynthesis.speak(make(text, 0.45)), {once: true});
    return true;
  } catch { return false; }
}
function speakWord(word) { return speak(String(word || '').trim(), 0.55, {repeatShort: true}); }
function soundsHtml(word, {open = false} = {}) {
  if (!open) return '';
  const parts = C.soundsOf(word);
  if (parts.length < 2) return '';
  return `<div class="sp-sounds" lang="en-GB" aria-label="Sounds: ${esc(parts.join(', '))}">${parts.map(p => `<span class="sp-sound">${esc(p)}</span>`).join('<span class="sp-sound-join" aria-hidden="true">·</span>')}</div>`;
}""", "speak")

rep("""function hearButtons(word, {sentence = false} = {}) {
  if (canSpeak()) return `<button type="button" class="button primary" data-act="hear" aria-label="Hear the word">🔊 Hear the word</button>${sentence ? `<button type="button" class="button secondary" data-act="hear-sentence">Hear it in a sentence</button>` : ''}`;
  return `<button type="button" class="button secondary" data-act="peek">👀 Show me the word</button>`;
}""", """function hearButtons(word, {sentence = false, sounds = false} = {}) {
  const hasSentence = sentence && !!(typeof word === 'object' ? word?.s : null);
  const soundBtn = sounds ? `<button type="button" class="button secondary" data-act="sound-out">Sound it out</button>` : '';
  if (canSpeak()) return `<button type="button" class="button primary" data-act="hear" aria-label="Hear the word">🔊 Hear the word</button>${hasSentence ? `<button type="button" class="button secondary" data-act="hear-sentence">Hear it in a sentence</button>` : ''}${soundBtn}`;
  return `<button type="button" class="button secondary" data-act="peek">👀 Show me the word</button>${soundBtn}`;
}""", "hearButtons")

rep("  const listOpts = C.LISTS.map(l => `<option value=\"${esc(l.id)}\" ${l.id === list.id ? 'selected' : ''}>${esc(l.name)}</option>`).join('');",
    "  const listOpts = C.GROUPS.map(g => `<optgroup label=\"${esc(g.name)}\">${C.LISTS.filter(l => l.group === g.id).map(l => `<option value=\"${esc(l.id)}\" ${l.id === list.id ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}</optgroup>`).join('');",
    "listOpts")

rep("""    <p class="sp-note">${esc(list.blurb)} When a test is passed (${Math.round(C.PASS_MARK * 100)}% or more) the next set comes up by itself. Otherwise the same set stays.${ui.saved ? ' <strong>Saved.</strong>' : ''}</p>
  </details>
  <p class="sp-note">Word lists: National curriculum in England, English Appendix 1: Spelling (DfE), Open Government Licence v3.0.</p>""",
"""    <p class="sp-note">${esc(list.blurb)} When a test is passed (${Math.round(C.PASS_MARK * 100)}% or more) the next set comes up by itself. Otherwise the same set stays.${ui.saved ? ' <strong>Saved.</strong>' : ''}</p>
    <div class="sp-actions" style="justify-content:flex-start;margin-top:8px"><button type="button" class="button secondary" data-act="find-level">Find my level</button></div>
    <p class="sp-note">A short check of 5 words. If you get 4 or more, we can try the next step. Everyone starts at Level 1 unless a grown-up picks a list here.</p>
  </details>
  <p class="sp-note">${esc(C.SOURCE_NOTE)}</p>""",
"settings")

rep("""    body = `${bubble('Look carefully at the word.')}<div class="sp-word" lang="en-GB">${esc(w.w)}</div><div class="sp-actions">${hearButtons(w.w)}<button type="button" class="button primary" data-act="next-step" data-autofocus>I have looked</button></div>`;
  } else if (u.step === 'say') {
    body = `${bubble('Say the word out loud.')}<div class="sp-word" lang="en-GB">${esc(w.w)}</div><div class="sp-actions">${hearButtons(w.w)}<button type="button" class="button primary" data-act="next-step" data-autofocus>I said it</button></div>`;""",
"""    body = `${bubble('Look carefully at the word.')}<div class="sp-word" lang="en-GB">${esc(w.w)}</div>${soundsHtml(w, {open: u.soundOut})}<div class="sp-actions">${hearButtons(w, {sounds: true})}<button type="button" class="button primary" data-act="next-step" data-autofocus>I have looked</button></div>`;
  } else if (u.step === 'say') {
    body = `${bubble('Say the word out loud.')}<div class="sp-word" lang="en-GB">${esc(w.w)}</div>${soundsHtml(w, {open: u.soundOut})}<div class="sp-actions">${hearButtons(w, {sounds: true})}<button type="button" class="button primary" data-act="next-step" data-autofocus>I said it</button></div>`;""",
"looksay")

rep("""    const hint = u.hint === 1 ? `<p class="sp-hint">It starts with “${esc(w.w[0])}”.</p>` : '';
    const tiles = u.hint >= 2 ? `<p class="sp-hint">Tap the letters to help you:</p>${kbdHtml(tilesFor(w.w))}` : '';
    body = `${bubble(u.attempts ? C.teddyMessage('again', u.attempts) : 'Type the word. Take your time.')}<div class="sp-actions">${hearButtons(w.w)}</div>${peekHtml(w.w)}${inputHtml(u.typed, pref.kbd)}${hint}${tiles}${pref.kbd && u.hint < 2 ? kbdHtml() : ''}<div class="sp-actions"><button type="button" class="button primary" data-act="check">Check</button><button type="button" class="button secondary" data-act="hint">${u.hint === 0 ? 'Give me a hint' : u.hint === 1 ? 'More help' : 'Hint shown'}</button><button type="button" class="button subtle" data-act="kbd-toggle" aria-pressed="${pref.kbd}">${pref.kbd ? 'Hide letter keyboard' : 'Letter keyboard'}</button></div>`;""",
"""    const hint = u.hint >= 1 ? `<p class="sp-hint">It starts with “${esc(w.w[0])}”.</p>` : '';
    const tiles = u.hint >= 3 ? `<p class="sp-hint">Tap the letters to help you:</p>${kbdHtml(tilesFor(w.w))}` : '';
    const hintLabel = u.hint === 0 ? 'Give me a hint' : u.hint === 1 ? 'Sound it out' : u.hint === 2 ? 'More help' : 'Hint shown';
    body = `${bubble(u.attempts ? C.teddyMessage('again', u.attempts) : 'Type the word. Take your time.')}<div class="sp-actions">${hearButtons(w, {sounds: true})}</div>${peekHtml(w.w)}${soundsHtml(w, {open: u.soundOut || u.hint >= 2})}${inputHtml(u.typed, pref.kbd)}${hint}${tiles}${pref.kbd && u.hint < 3 ? kbdHtml() : ''}<div class="sp-actions"><button type="button" class="button primary" data-act="check">Check</button><button type="button" class="button secondary" data-act="hint">${hintLabel}</button><button type="button" class="button subtle" data-act="kbd-toggle" aria-pressed="${pref.kbd}">${pref.kbd ? 'Hide letter keyboard' : 'Letter keyboard'}</button></div>`;""",
"write")

rep("  <div class=\"sp-actions\">${hearButtons(w.w, {sentence: !!w.s && canSpeak()})}</div>${peekHtml(w.w)}${inputHtml(u.typed, pref.kbd)}",
    "  <div class=\"sp-actions\">${hearButtons(w, {sentence: true})}</div>${peekHtml(w.w)}${inputHtml(u.typed, pref.kbd)}",
    "test-hear")

rep("    case 'hear': { const w = (ui.queue ? ui.queue[ui.i] : ui.words?.[ui.i]); if (w) speak(w.w, 0.7); break; }",
    "    case 'hear': { const w = (ui.queue ? ui.queue[ui.i] : ui.words?.[ui.i]); if (w) speakWord(w.w); break; }",
    "hear")

rep("    case 'hint': { typedNow(); ui.hint = Math.min(2, ui.hint + 1); const keep = ui.typed; render({focus: false}); const i = $('#sp-input'); if (i) { i.value = keep; i.focus({preventScroll: true}); } break; }",
    """    case 'hint': { typedNow(); ui.hint = Math.min(3, ui.hint + 1); if (ui.hint >= 2) ui.soundOut = true; const keep = ui.typed; render({focus: false}); const i = $('#sp-input'); if (i) { i.value = keep; i.focus({preventScroll: true}); } break; }
    case 'sound-out': { typedNow(); ui.soundOut = true; const keep = ui.typed; const w = (ui.queue ? ui.queue[ui.i] : ui.words?.[ui.i]); render({focus: false}); const i = $('#sp-input'); if (i) { i.value = keep; } say('Sounds: ' + C.soundsLabel(w)); if (w) speakWord(w.w); break; }
    case 'find-level': startPlacement(C.PLACEMENT_ORDER.includes(C.activeListId(p)) ? C.activeListId(p) : C.DEFAULT_LIST); break;
    case 'place-next': {
      const w = ui.words[ui.i]; ui.answers.push({word: w.w, typed: typedNow()}); ui.i++; ui.typed = ''; ui.peek = false;
      if (ui.i >= ui.words.length) finishPlacement(); else render();
      break;
    }
    case 'place-start': { persist(pr => C.setActiveList(pr, ui.listId)); startPractice(C.currentSet(learner(), ui.listId)); break; }
    case 'place-next-level': if (ui.next) startPlacement(ui.next); break;""",
    "hint+new")

rep("    case 'look-again': Object.assign(ui, {step: 'look', typed: '', hint: 0, peek: false}); render(); break;",
    "    case 'look-again': Object.assign(ui, {step: 'look', typed: '', hint: 0, peek: false, soundOut: false}); render(); break;",
    "look-again")

rep("  ui = {view: 'practice', set, queue: set.words.map(w => ({...w})), i: 0, step: 'look', attempts: 0, typed: '', hint: 0, mastered: [], firstTry: 0, requeued: new Set(), last: null, msg: '', peek: false};",
    "  ui = {view: 'practice', set, queue: set.words.map(w => ({...w})), i: 0, step: 'look', attempts: 0, typed: '', hint: 0, mastered: [], firstTry: 0, requeued: new Set(), last: null, msg: '', peek: false, soundOut: false};",
    "startPractice")

rep("function resetWord() { Object.assign(ui, {step: 'look', attempts: 0, typed: '', hint: 0, last: null, msg: '', peek: false}); }",
    "function resetWord() { Object.assign(ui, {step: 'look', attempts: 0, typed: '', hint: 0, last: null, msg: '', peek: false, soundOut: false}); }",
    "resetWord")

# Insert placement views and wire render + Enter key for place-next
rep("function practiceDoneView() {",
"""function placeView() {
  const u = ui, w = u.words[u.i], last = u.i + 1 >= u.words.length;
  const list = C.listById(u.listId);
  return `<div class="sp-wrap"><section class="sp-card"><h1 class="sr">Find my level</h1><div class="sp-meta"><span>Find my level · ${esc(list?.short || '')}</span><span>Word ${u.i + 1} of ${u.words.length}</span></div>
  <div class="sp-stage"><div class="sp-bubble">${teddy()}<p>${canSpeak() ? 'Press the button to hear the word, then type it.' : 'Press the button to see the word for a moment, then type it.'}</p></div>
  <div class="sp-actions">${hearButtons(w, {sentence: true})}</div>${peekHtml(w.w)}${inputHtml(u.typed, pref.kbd)}${pref.kbd ? kbdHtml() : ''}
  <div class="sp-actions"><button type="button" class="button primary" data-act="place-next">${last ? 'See my result' : 'Next word'}</button><button type="button" class="button subtle" data-act="kbd-toggle" aria-pressed="${pref.kbd}">${pref.kbd ? 'Hide letter keyboard' : 'Letter keyboard'}</button></div></div></section>${backLinks()}</div>`;
}
function placeResultView() {
  const u = ui, r = u.result, list = C.listById(u.listId), next = u.next ? C.listById(u.next) : null;
  const msg = u.ready ? 'This looks like a good place to start.' : 'Lovely spelling. We can try the next step, or start practising here.';
  return `<div class="sp-wrap"><section class="sp-card"><div class="sp-stage"><h1 class="sp-score">${esc(C.resultLine(r.score, r.total))}</h1>
  <div class="sp-bubble">${teddy()}<p>${esc(msg)}</p></div>
  <p class="sp-hint">${esc(list?.name || '')}</p>
  <div class="sp-actions"><button type="button" class="button ${u.ready && next ? 'secondary' : 'primary'}" data-act="place-start" ${u.ready && next ? '' : 'data-autofocus'}>Practise ${esc(list?.short || 'this list')}</button>${next ? `<button type="button" class="button ${u.ready ? 'primary' : 'secondary'}" data-act="place-next-level" ${u.ready ? 'data-autofocus' : ''}>Try ${esc(next.short)}</button>` : ''}</div>
  </div></section>${backLinks()}</div>`;
}
function startPlacement(listId) {
  const words = C.placementWords(listId, 5);
  if (words.length < 3) { ui = {view: 'home'}; return render(); }
  ui = {view: 'place', listId, words, i: 0, typed: '', answers: [], peek: false};
  render();
}
function finishPlacement() {
  const result = C.scoreTest(ui.answers);
  const ready = result.score < C.PLACEMENT_PASS;
  const next = result.score >= C.PLACEMENT_PASS ? C.nextPlacementList(ui.listId) : null;
  ui = {view: 'place-result', listId: ui.listId, result, next, ready};
  render();
}

function practiceDoneView() {""",
"place-views")

rep("  root.innerHTML = ({home: homeView, practice: practiceView, test: testView, results: resultsView, 'practice-done': practiceDoneView}[ui.view] || homeView)();",
    "  root.innerHTML = ({home: homeView, practice: practiceView, test: testView, results: resultsView, 'practice-done': practiceDoneView, place: placeView, 'place-result': placeResultView}[ui.view] || homeView)();",
    "render")

rep("  act(ui.view === 'test' ? 'test-next' : 'check');",
    "  act(ui.view === 'test' ? 'test-next' : ui.view === 'place' ? 'place-next' : 'check');",
    "enter")

p.write_text(t, encoding="utf-8")
print("centre js patched")
