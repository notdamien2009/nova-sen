import test from 'node:test';
import assert from 'node:assert/strict';
import {LISTS, listById, setById, wordIndex, chunk, defaultListFor, GROUPS, soundsOf, soundsLabel, DEFAULT_LIST, placementWords, nextPlacementList, PLACEMENT_ORDER, PLACEMENT_PASS, SOURCE_NOTE} from '../public/spelling-lists.js';
import * as C from '../public/spelling-core.js';

const words = id => listById(id).sets.flatMap(s => s.words.map(w => w.w));

test('word lists: phonics-first groups, set sizes of 4-6, no duplicates inside a list', () => {
  assert.deepEqual(GROUPS.map(g => g.id), ['phonics', 'tricky', 'everyday', 'school']);
  assert.deepEqual(LISTS.map(l => l.id), ['p1', 'p2', 'p3', 'p4', 'p5', 'tricky', 'everyday', 'y1', 'y2', 'y34', 'y56']);
  assert.ok(LISTS.filter(l => l.group === 'phonics').every(l => ['p1', 'p2', 'p3', 'p4', 'p5'].includes(l.id)));
  for (const l of LISTS) {
    assert.ok(l.sets.length >= 3, l.id);
    const seen = new Set();
    for (const s of l.sets) {
      assert.ok(s.words.length >= 4 && s.words.length <= 6, `${s.id} has ${s.words.length}`);
      assert.equal(s.listId, l.id);
      for (const w of s.words) { assert.match(w.w, /^[A-Za-z']+$/); assert.ok(!seen.has(w.w.toLowerCase()), `dup ${w.w} in ${l.id}`); seen.add(w.w.toLowerCase()); }
    }
  }
  assert.equal(new Set(LISTS.flatMap(l => l.sets.map(s => s.id))).size, LISTS.reduce((n, l) => n + l.sets.length, 0));
});

test('phonics lists include gentle first words and later digraphs', () => {
  const p1 = words('p1'), p3 = words('p3'), p4 = words('p4'), p5 = words('p5');
  for (const w of ['at', 'sat', 'pin', 'tap', 'dog', 'cat', 'sun', 'bed', 'hat', 'mum', 'dad']) assert.ok(p1.includes(w), w);
  for (const w of ['ship', 'chip', 'shop', 'fish', 'duck', 'bell', 'ring']) assert.ok(p3.includes(w), w);
  for (const w of ['rain', 'feet', 'night', 'boat', 'moon', 'car', 'fork']) assert.ok(p4.includes(w), w);
  for (const w of ['frog', 'jump', 'hand', 'stop', 'milk']) assert.ok(p5.includes(w), w);
  assert.ok(p1.length >= 24 && p1.length <= 40);
});

test('tricky words follow the Letters and Sounds order in small sets', () => {
  const t = words('tricky');
  assert.deepEqual(listById('tricky').sets[0].words.map(w => w.w), ['the', 'to', 'I', 'no', 'go', 'into']);
  for (const w of ['he', 'she', 'we', 'me', 'be', 'was', 'my', 'you', 'they', 'her', 'all', 'are', 'said', 'have', 'like', 'so', 'do', 'some', 'come']) assert.ok(t.includes(w), w);
});

test('everyday words cover life-skills spelling', () => {
  const e = words('everyday');
  for (const w of ['mum', 'dad', 'home', 'school', 'stop', 'go', 'yes', 'no', 'help', 'toilet', 'exit', 'open', 'push', 'pull', 'hot', 'cold', 'in', 'out', 'up', 'down', 'Monday', 'Sunday', 'red', 'blue', 'green', 'yellow']) assert.ok(e.includes(w), w);
  assert.ok(!e.some(w => /name/i.test(w) && w.toLowerCase() !== 'name'));
});

test('school year lists stay as later levels (spot checks from DfE Appendix 1)', () => {
  const y1 = words('y1'), y2 = words('y2'), y34 = words('y34'), y56 = words('y56');
  assert.equal(y1.length, 45);
  for (const w of ['the', 'said', 'were', 'friend', 'school', 'house', 'our', 'push', 'pull']) assert.ok(y1.includes(w), w);
  assert.ok(y2.length >= 55);
  for (const w of ['because', 'beautiful', 'children', 'people', 'water', 'climb', 'Christmas']) assert.ok(y2.includes(w), w);
  assert.ok(y34.length >= 100);
  for (const w of ['accident', 'February', 'library', 'strength', 'women', 'knowledge', 'potatoes']) assert.ok(y34.includes(w), w);
  assert.ok(y56.length >= 100);
  for (const w of ['accommodate', 'conscience', 'rhythm', 'yacht', 'necessary', 'parliament']) assert.ok(y56.includes(w), w);
  assert.ok(!y1.includes('Mr') && !y2.includes('Mr'));
  assert.equal(listById('y1').group, 'school');
});

test('every phonics, tricky and everyday word has a calm sentence and a sound split that matches the word', () => {
  const upset = /kill|dead|die|blood|hurt|pain|gun|shot|hate|stupid|ugly|smack|hit me/i;
  for (const l of LISTS.filter(l => l.group !== 'school')) {
    for (const s of l.sets) for (const w of s.words) {
      assert.ok(w.s && w.s.length > 3, `sentence ${s.id} ${w.w}`);
      assert.doesNotMatch(w.s, upset, `${w.w}: ${w.s}`);
      assert.ok(w.s.toLowerCase().includes(w.w.toLowerCase()) || w.w.length <= 2, `${w.w}: ${w.s}`);
      assert.ok(Array.isArray(w.p) && w.p.length, `sounds ${w.w}`);
      assert.equal(w.p.join('').toLowerCase(), w.w.toLowerCase(), `${w.w} ${w.p}`);
    }
  }
  assert.equal(soundsLabel({w: 'ship', p: ['sh', 'i', 'p']}), 'sh-i-p');
  assert.deepEqual(soundsOf('ship'), wordIndex().get('ship').p);
  assert.equal(setById('p1-1').words[0].w, 'at');
  assert.equal(setById('nope'), null);
  assert.ok(SOURCE_NOTE.includes('Letters and Sounds'));
  assert.ok(SOURCE_NOTE.includes('Appendix 1'));
});

test('chunk spreads words evenly and never makes tiny sets', () => {
  assert.deepEqual(chunk([...Array(14).keys()], 6).map(x => x.length).every(n => n >= 4 && n <= 6), true);
  assert.deepEqual(chunk([...Array(104).keys()], 6).map(x => x.length).filter(n => n > 6 || n < 4), []);
  assert.deepEqual(chunk([1, 2, 3], 6).map(x => x.length), [3]);
});

test('default list is always Level 1, not the school year', () => {
  assert.equal(DEFAULT_LIST, 'p1');
  assert.equal(defaultListFor({levels: {English: 1}}), 'p1');
  assert.equal(defaultListFor({levels: {English: 2}}), 'p1');
  assert.equal(defaultListFor({levels: {English: 6}}), 'p1');
  assert.equal(defaultListFor({}), 'p1');
});

test('checkWord marks right letters gently and ignores case and spaces', () => {
  assert.equal(C.checkWord('Friend', ' friend ').correct, true);
  const r = C.checkWord('friend', 'freind');
  assert.equal(r.correct, false);
  assert.deepEqual(r.letters.map(l => l.ok), [true, true, false, false, true, true]);
  assert.equal(r.rightCount, 4);
  assert.equal(C.checkWord('cat', '').correct, false);
  assert.equal(C.checkWord('cat', 'cats').tooLong, true);
  assert.equal(C.checkWord('cats', 'ca').tooShort, true);
});

test('scoreTest counts correct answers and lists missed words', () => {
  const r = C.scoreTest([{word: 'cat', typed: 'cat'}, {word: 'dog', typed: 'dgo'}, {word: 'sun', typed: 'SUN '}, {word: 'pen', typed: ''}]);
  assert.equal(r.score, 2); assert.equal(r.total, 4); assert.equal(r.percent, 50); assert.equal(r.passed, false);
  assert.deepEqual(r.missed, ['dog', 'pen']);
  const ten = C.scoreTest(Array.from({length: 10}, (_, i) => ({word: 'w' + i, typed: i < 8 ? 'w' + i : 'x'})));
  assert.equal(ten.passed, true); assert.equal(C.resultLine(ten.score, ten.total), 'You got 8 of 10');
  assert.equal(C.scoreTest([{word: 'a', typed: 'a'}, {word: 'b', typed: 'x'}, {word: 'c', typed: 'c'}, {word: 'd', typed: 'd'}, {word: 'e', typed: 'x'}]).passed, false);
  assert.equal(C.scoreTest([]).passed, false);
});

test('teddy messages are encouraging (no negative wording)', () => {
  for (const k of ['right', 'close', 'again', 'done', 'test-high', 'test-mid', 'test-low']) for (let i = 0; i < 4; i++) {
    assert.doesNotMatch(C.teddyMessage(k, i), /wrong|incorrect|fail|bad|mistake|error|✗|❌/i, k);
  }
});

const learner = () => ({id: 'a', name: 'Sam', levels: {English: 6}, days: {}});
const resultOf = (set, correctCount) => C.scoreTest(set.words.map((w, i) => ({word: w.w, typed: i < correctCount ? w.w : 'zzz'})));

test('a new learner starts at Level 1 set 1, even if their English year is high', () => {
  const p = learner();
  assert.equal(C.activeListId(p), 'p1');
  assert.equal(C.currentSet(p).id, 'p1-1');
  assert.equal(C.summary(p).setNumber, 1);
  assert.match(C.summary(p).listShort, /Level 1/);
});

test('passing the current set moves on in order; not passing keeps the same set', () => {
  const p = learner(), s1 = C.currentSet(p);
  assert.equal(s1.words.length, 4);
  let out = C.recordTest(p, s1, resultOf(s1, 2));
  assert.equal(out.advanced, false); assert.equal(C.currentSet(p).id, 'p1-1');
  assert.equal(out.detail.passed, false);
  assert.equal(p.spelling.needsPractice.length, 2);
  out = C.recordTest(p, s1, resultOf(s1, 4));
  assert.equal(out.advanced, true); assert.equal(out.nextSetId, 'p1-2'); assert.equal(C.currentSet(p).id, 'p1-2');
  assert.equal(p.spelling.sets['p1-1'].passed, true); assert.equal(p.spelling.sets['p1-1'].tests, 2);
  C.recordTest(p, s1, resultOf(s1, 4));
  assert.equal(C.currentSet(p).id, 'p1-2');
});

test('needs-practice words are added on a miss and removed when spelled right', () => {
  const p = learner(), s1 = C.currentSet(p);
  C.recordTest(p, s1, resultOf(s1, 2));
  const missed = [...p.spelling.needsPractice];
  assert.deepEqual(missed, s1.words.slice(2).map(w => w.w));
  const set = C.needsPracticeSet(p);
  assert.equal(set.id, C.NEEDS_SET_ID); assert.equal(set.words.length, 2); assert.ok(set.words[0].s);
  const out = C.recordTest(p, set, resultOf(set, 2));
  assert.equal(out.advanced, false); assert.deepEqual(p.spelling.needsPractice, []);
  assert.equal(C.needsPracticeSet(p), null);
  C.recordTest(p, s1, resultOf(s1, 0));
  C.recordPractice(p, s1, {masteredWords: [s1.words[0].w], firstTry: 1});
  assert.ok(!p.spelling.needsPractice.includes(s1.words[0].w));
  assert.equal(p.spelling.needsPractice.length, 3);
});

test('finishing the last set marks the list complete and stays put', () => {
  const p = learner(); C.setCurrentSet(p, 'p1-6');
  const last = C.currentSet(p), need = Math.ceil(last.words.length * C.PASS_MARK);
  const out = C.recordTest(p, last, resultOf(last, need));
  assert.equal(out.advanced, false); assert.equal(p.spelling.complete.p1, true); assert.equal(C.currentSet(p).id, 'p1-6');
});

test('results are logged as factual events and the completion detail is complete', () => {
  const p = learner(), s1 = C.currentSet(p);
  const pr = C.recordPractice(p, s1, {masteredWords: s1.words.map(w => w.w), firstTry: 3});
  const te = C.recordTest(p, s1, resultOf(s1, 4));
  const events = Object.values(p.days).flatMap(d => d.events);
  assert.equal(events.length, 2);
  assert.ok(events.every(e => e.type === 'spelling' && e.status === 'finished' && e.itemId === 'spelling:p1-1' && typeof e.title === 'string'));
  assert.equal(pr.detail.mode, 'practice'); assert.equal(te.detail.mode, 'test');
  for (const k of ['learnerId', 'mode', 'listId', 'setId', 'setName', 'score', 'total', 'at']) assert.ok(k in te.detail, k);
  assert.equal(te.detail.passed, true); assert.equal(te.detail.nextSetId, 'p1-2');
  assert.equal(C.COMPLETE_EVENT, 'nova:spelling-complete');
  assert.equal(p.spelling.history.length, 2);
});

test('timetable hook: next set and url; parent can choose list and set', () => {
  const p = learner();
  const n = C.nextForTimetable(p);
  assert.equal(n.url, '/spelling?mode=practice'); assert.equal(n.setId, 'p1-1'); assert.match(n.label, /Level 1/);
  assert.equal(C.nextForTimetable(p, 'test').url, '/spelling?mode=test');
  assert.equal(C.setActiveList(p, 'y2'), true); assert.equal(C.nextForTimetable(p).setId, 'y2-1');
  assert.equal(C.setActiveList(p, 'nope'), false);
  C.setCurrentSet(p, 'y2-3'); assert.equal(C.summary(p).setNumber, 3);
  assert.equal(C.spellingUrl('practice', {set: 'p2-1', return: '/my-day'}), '/spelling?mode=practice&set=p2-1&return=%2Fmy-day');
});

test('old Starter progress migrates onto Level 1', () => {
  const p = {id: 'b', levels: {English: 3}, spelling: {list: 'starter', current: {starter: 'starter-2'}, sets: {}, needsPractice: [], history: []}};
  const s = C.ensure(p);
  assert.equal(s.list, 'p1');
  assert.equal(s.current.p1, 'p1-2');
  assert.equal(s.current.starter, undefined);
  assert.equal(C.currentSet(p).id, 'p1-2');
  const q = {id: 'c', spelling: {list: 'zzz'}};
  assert.equal(C.ensure(q).list, 'p1');
});

test('ensure repairs a damaged spelling record; history is capped', () => {
  const p = {id: 'b', levels: {English: 5}, spelling: {list: 'zzz', sets: 4, needsPractice: 'x', history: null}};
  const s = C.ensure(p);
  assert.equal(s.list, 'p1'); assert.deepEqual(s.needsPractice, []); assert.deepEqual(s.history, []);
  const set = C.currentSet(p);
  for (let i = 0; i < 60; i++) C.recordPractice(p, set, {firstTry: 1});
  assert.equal(p.spelling.history.length, 50);
});

test('Find my level picks 5 words and steps on to the next phonics list after 4 or more', () => {
  const five = placementWords('p1', 5);
  assert.equal(five.length, 5);
  assert.equal(new Set(five.map(w => w.w)).size, 5);
  assert.deepEqual(PLACEMENT_ORDER, ['p1', 'p2', 'p3', 'p4', 'p5', 'tricky']);
  assert.equal(nextPlacementList('p1'), 'p2');
  assert.equal(nextPlacementList('p5'), 'tricky');
  assert.equal(nextPlacementList('tricky'), null);
  assert.equal(nextPlacementList('y1'), null);
  assert.equal(PLACEMENT_PASS, 4);
  const r = C.scoreTest(five.map((w, i) => ({word: w.w, typed: i < 4 ? w.w : 'zzz'})));
  assert.equal(r.score, 4); assert.equal(r.passed, true);
});

test('My Progress section renders safely', () => {
  const p = learner();
  assert.match(C.progressHtml(p), /Open the Spelling Centre/);
  const s1 = C.currentSet(p); C.recordTest(p, s1, resultOf(s1, 4));
  const html = C.progressHtml(p);
  assert.match(html, /You got 4 of 4/); assert.match(html, /Level 1/);
  assert.doesNotMatch(html, /<script/i);
});
