import test from 'node:test';
import assert from 'node:assert/strict';
import {LISTS, listById, setById, wordIndex, chunk, defaultListFor} from '../public/spelling-lists.js';
import * as C from '../public/spelling-core.js';

const words = id => listById(id).sets.flatMap(s => s.words.map(w => w.w));

test('word lists: expected lists, set sizes of 5-10 words, no duplicates inside a list', () => {
  assert.deepEqual(LISTS.map(l => l.id), ['starter', 'y1', 'y2', 'y34', 'y56']);
  for (const l of LISTS) {
    assert.ok(l.sets.length >= 3, l.id);
    const seen = new Set();
    for (const s of l.sets) {
      assert.ok(s.words.length >= 5 && s.words.length <= 10, `${s.id} has ${s.words.length}`);
      assert.equal(s.listId, l.id);
      for (const w of s.words) { assert.match(w.w, /^[A-Za-z']+$/); assert.ok(!seen.has(w.w.toLowerCase()), `dup ${w.w} in ${l.id}`); seen.add(w.w.toLowerCase()); }
    }
  }
  assert.equal(new Set(LISTS.flatMap(l => l.sets.map(s => s.id))).size, LISTS.reduce((n, l) => n + l.sets.length, 0));
});

test('word lists: statutory words are present (spot checks from the DfE Appendix 1 lists)', () => {
  const y1 = words('y1'), y2 = words('y2'), y34 = words('y34'), y56 = words('y56');
  assert.equal(y1.length, 45);
  for (const w of ['the', 'said', 'were', 'friend', 'school', 'house', 'our', 'push', 'pull']) assert.ok(y1.includes(w), w);
  assert.ok(y2.length >= 55);
  for (const w of ['because', 'beautiful', 'children', 'people', 'water', 'climb', 'Christmas']) assert.ok(y2.includes(w), w);
  assert.ok(y34.length >= 100);
  for (const w of ['accident', 'February', 'library', 'strength', 'women', 'knowledge', 'potatoes']) assert.ok(y34.includes(w), w);
  assert.ok(y56.length >= 100);
  for (const w of ['accommodate', 'conscience', 'rhythm', 'yacht', 'necessary', 'Parliament'.toLowerCase()]) assert.ok(y56.includes(w), w);
  assert.ok(!y1.includes('Mr') && !y2.includes('Mr'));
});

test('word lists: sentences are strings that contain their word; sets resolve by id', () => {
  for (const l of LISTS) for (const s of l.sets) for (const w of s.words) if (w.s) {
    assert.ok(w.s.toLowerCase().includes(w.w.toLowerCase().slice(0, Math.max(2, w.w.length - 2))), `${w.w}: ${w.s}`);
  }
  assert.equal(setById('y1-1').words[0].w, 'the');
  assert.equal(setById('nope'), null);
  assert.ok(wordIndex().get('because').s);
});

test('chunk spreads words evenly and never makes tiny sets', () => {
  assert.deepEqual(chunk([...Array(14).keys()], 10).map(x => x.length), [7, 7]);
  assert.deepEqual(chunk([...Array(104).keys()], 10).map(x => x.length).filter(n => n > 10 || n < 5), []);
  assert.deepEqual(chunk([1, 2, 3], 10).map(x => x.length), [3]);
});

test('default list follows the English level', () => {
  assert.equal(defaultListFor({levels: {English: 1}}), 'y1');
  assert.equal(defaultListFor({levels: {English: 2}}), 'y2');
  assert.equal(defaultListFor({levels: {English: 4}}), 'y34');
  assert.equal(defaultListFor({levels: {English: 6}}), 'y56');
  assert.equal(defaultListFor({}), 'y1');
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

const learner = () => ({id: 'a', name: 'Sam', levels: {English: 1}, days: {}});
const resultOf = (set, correctCount) => C.scoreTest(set.words.map((w, i) => ({word: w.w, typed: i < correctCount ? w.w : 'zzz'})));

test('default set follows the level and the first set is current', () => {
  const p = learner();
  assert.equal(C.activeListId(p), 'y1');
  assert.equal(C.currentSet(p).id, 'y1-1');
  assert.equal(C.summary(p).setNumber, 1);
});

test('passing the current set moves on in order; not passing keeps the same set', () => {
  const p = learner(), s1 = C.currentSet(p);
  let out = C.recordTest(p, s1, resultOf(s1, 3));
  assert.equal(out.advanced, false); assert.equal(C.currentSet(p).id, 'y1-1');
  assert.equal(out.detail.passed, false);
  assert.equal(p.spelling.needsPractice.length, 2);
  out = C.recordTest(p, s1, resultOf(s1, 4));
  assert.equal(out.advanced, true); assert.equal(out.nextSetId, 'y1-2'); assert.equal(C.currentSet(p).id, 'y1-2');
  assert.equal(p.spelling.sets['y1-1'].passed, true); assert.equal(p.spelling.sets['y1-1'].tests, 2);
  // passing an older set does not move the learner on again
  C.recordTest(p, s1, resultOf(s1, 5));
  assert.equal(C.currentSet(p).id, 'y1-2');
});

test('needs-practice words are added on a miss and removed when spelled right', () => {
  const p = learner(), s1 = C.currentSet(p);
  C.recordTest(p, s1, resultOf(s1, 3));
  const missed = [...p.spelling.needsPractice];
  assert.deepEqual(missed, s1.words.slice(3).map(w => w.w));
  const set = C.needsPracticeSet(p);
  assert.equal(set.id, C.NEEDS_SET_ID); assert.equal(set.words.length, 2); assert.ok(set.words[0].s);
  const out = C.recordTest(p, set, resultOf(set, 2));
  assert.equal(out.advanced, false); assert.deepEqual(p.spelling.needsPractice, []);
  assert.equal(C.needsPracticeSet(p), null);
  C.recordTest(p, s1, resultOf(s1, 0));
  C.recordPractice(p, s1, {masteredWords: [s1.words[0].w], firstTry: 1});
  assert.ok(!p.spelling.needsPractice.includes(s1.words[0].w));
  assert.equal(p.spelling.needsPractice.length, 4);
});

test('finishing the last set marks the list complete and stays put', () => {
  const p = learner(); C.setCurrentSet(p, 'y1-9');
  const last = C.currentSet(p), out = C.recordTest(p, last, resultOf(last, 5));
  assert.equal(out.advanced, false); assert.equal(p.spelling.complete.y1, true); assert.equal(C.currentSet(p).id, 'y1-9');
});

test('results are logged as factual events and the completion detail is complete', () => {
  const p = learner(), s1 = C.currentSet(p);
  const pr = C.recordPractice(p, s1, {masteredWords: s1.words.map(w => w.w), firstTry: 4});
  const te = C.recordTest(p, s1, resultOf(s1, 5));
  const events = Object.values(p.days).flatMap(d => d.events);
  assert.equal(events.length, 2);
  assert.ok(events.every(e => e.type === 'spelling' && e.status === 'finished' && e.itemId === 'spelling:y1-1' && typeof e.title === 'string'));
  assert.equal(pr.detail.mode, 'practice'); assert.equal(te.detail.mode, 'test');
  for (const k of ['learnerId', 'mode', 'listId', 'setId', 'setName', 'score', 'total', 'at']) assert.ok(k in te.detail, k);
  assert.equal(te.detail.passed, true); assert.equal(te.detail.nextSetId, 'y1-2');
  assert.equal(C.COMPLETE_EVENT, 'nova:spelling-complete');
  assert.equal(p.spelling.history.length, 2);
});

test('timetable hook: next set and url; parent can choose list and set', () => {
  const p = learner();
  const n = C.nextForTimetable(p);
  assert.equal(n.url, '/spelling?mode=practice'); assert.equal(n.setId, 'y1-1'); assert.match(n.label, /Year 1/);
  assert.equal(C.nextForTimetable(p, 'test').url, '/spelling?mode=test');
  assert.equal(C.setActiveList(p, 'y2'), true); assert.equal(C.nextForTimetable(p).setId, 'y2-1');
  assert.equal(C.setActiveList(p, 'nope'), false);
  C.setCurrentSet(p, 'y2-3'); assert.equal(C.summary(p).setNumber, 3);
  assert.equal(C.spellingUrl('practice', {set: 'y2-3', return: '/my-day'}), '/spelling?mode=practice&set=y2-3&return=%2Fmy-day');
});

test('ensure repairs a damaged spelling record; history is capped', () => {
  const p = {id: 'b', levels: {English: 5}, spelling: {list: 'zzz', sets: 4, needsPractice: 'x', history: null}};
  const s = C.ensure(p);
  assert.equal(s.list, 'y56'); assert.deepEqual(s.needsPractice, []); assert.deepEqual(s.history, []);
  const set = C.currentSet(p);
  for (let i = 0; i < 60; i++) C.recordPractice(p, set, {firstTry: 1});
  assert.equal(p.spelling.history.length, 50);
});

test('My Progress section renders safely', () => {
  const p = learner();
  assert.match(C.progressHtml(p), /Open the Spelling Centre/);
  const s1 = C.currentSet(p); C.recordTest(p, s1, resultOf(s1, 4));
  const html = C.progressHtml(p);
  assert.match(html, /You got 4 of 5/); assert.match(html, /Year 1/);
  assert.doesNotMatch(html, /<script/i);
});