import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {addSlot, calmDay, dayKey, emptyWeek, filterTopics, groupTopics, MAX_SLOTS, moveSlot, normalizeWeek, presentSlot, removeSlot, setDone, splitDay, updateSlot} from '../public/sen-week.js';

const lesson = (id = 's-learn') => ({id, time:'09:15', minutes:20, kind:'lesson', lessonId:'SEN-IND-001', tier:'build'});
const snack = (id = 's-snack') => ({id, time:'09:40', minutes:15, kind:'activity', activity:'snack'});

test('normalise keeps a safe week and drops junk', () => {
  const week = normalizeWeek({
    slots:{
      mon:[lesson(), {id:'bad id', kind:'activity', activity:'snack'}, {id:'s-x', kind:'nope', activity:'nope', time:'99:00', minutes:3}],
      fri:Array.from({length:MAX_SLOTS + 4}, (_, i) => snack('s-' + i)),
    },
    done:{'2026-12-04':['s-learn', 's-learn', 'bad id'], 'not-a-date':['s-learn']},
    extra:true,
  });
  assert.equal(week.version, 1);
  assert.equal(week.slots.mon.length, 2);
  assert.equal(week.slots.mon[1].activity, 'break');
  assert.equal(week.slots.mon[1].time, '09:00');
  assert.equal(week.slots.fri.length, MAX_SLOTS);
  assert.deepEqual(week.done, {'2026-12-04':['s-learn']});
  assert.equal(week.extra, undefined);
  assert.deepEqual(normalizeWeek(null), emptyWeek());
});

test('add, remove, reorder and edit stay on the chosen day', () => {
  let week = emptyWeek();
  week = addSlot(week, 'mon', lesson());
  week = addSlot(week, 'mon', snack());
  week = addSlot(week, 'tue', snack('s-tue'));
  assert.deepEqual(week.slots.mon.map(slot => slot.id), ['s-learn', 's-snack']);
  week = moveSlot(week, 'mon', 's-snack', -1);
  assert.deepEqual(week.slots.mon.map(slot => slot.id), ['s-snack', 's-learn']);
  assert.deepEqual(moveSlot(week, 'mon', 's-snack', -1).slots.mon.map(slot => slot.id), ['s-snack', 's-learn']);
  week = updateSlot(week, 'mon', 's-learn', {time:'10:05', tier:'apply', lessonId:'SEN-SEM-004'});
  assert.equal(week.slots.mon[1].time, '10:05');
  assert.equal(week.slots.mon[1].tier, 'apply');
  assert.equal(week.slots.mon[1].lessonId, 'SEN-SEM-004');
  week = removeSlot(week, 'mon', 's-snack');
  assert.deepEqual(week.slots.mon.map(slot => slot.id), ['s-learn']);
  assert.equal(week.slots.tue.length, 1);
  const full = addSlot({...emptyWeek(), slots:{...emptyWeek().slots, mon:Array.from({length:MAX_SLOTS}, (_, i) => snack('s-full-' + i))}}, 'mon', snack('s-extra'));
  assert.equal(full.slots.mon.length, MAX_SLOTS);
});

test('now, next and later follow the order and done is per date', () => {
  const slots = [lesson('s-a'), snack('s-b'), lesson('s-c')];
  assert.deepEqual(splitDay(slots, []).now.id, 's-a');
  assert.equal(splitDay(slots, []).next.id, 's-b');
  assert.deepEqual(splitDay(slots, []).later.map(slot => slot.id), ['s-c']);
  const doneOnce = splitDay(slots, ['s-a']);
  assert.equal(doneOnce.now.id, 's-b');
  assert.equal(doneOnce.next.id, 's-c');
  assert.equal(doneOnce.later.length, 0);
  assert.equal(splitDay(slots, ['s-a', 's-b', 's-c']).now, null);
  let week = addSlot(addSlot(emptyWeek(), 'fri', slots[0]), 'fri', slots[1]);
  week = setDone(week, '2026-12-04', 's-a', true);
  week = setDone(week, '2026-12-11', 's-b', true);
  assert.deepEqual(week.done['2026-12-04'], ['s-a']);
  assert.deepEqual(week.done['2026-12-11'], ['s-b']);
  week = setDone(week, '2026-12-04', 's-a', false);
  assert.equal(week.done['2026-12-04'], undefined);
});

test('a calm day and lesson labels are ready for a parent', () => {
  const day = calmDay();
  assert.equal(day.length, 7);
  assert.equal(day[0].activity, 'hello');
  assert.equal(day.filter(slot => slot.kind === 'lesson').length, 2);
  const topics = [{id:'SEN-IND-001', title:'Washing my hands', emoji:'🏠', strand:'Independence & Life Skills', unit:'Looking after myself', levels:{explore:{}, build:{}, apply:{}}}];
  assert.equal(presentSlot(lesson(), topics).title, 'Washing my hands');
  assert.equal(presentSlot(lesson(), topics).detail, 'Build');
  assert.equal(presentSlot({id:'s-open', kind:'lesson', lessonId:'', tier:'explore'}, topics).canOpen, false);
  assert.equal(presentSlot(snack(), topics).title, 'Snack');
});

test('lessons group by strand and unit and search finds them', () => {
  const topics = [
    {id:'SEN-COM-001', title:'Looking and listening', strand:'Communication & Interaction', unit:'Listening & attention', levels:{explore:{objective:'Turns towards a sound', vocab:'look'}}},
    {id:'SEN-NUM-002', title:'Counting to 5', strand:'Functional Numeracy', unit:'Number', levels:{explore:{objective:'Counts objects', vocab:'one'}}},
  ];
  assert.equal(filterTopics(topics, {q:'sound'}).length, 1);
  assert.equal(filterTopics(topics, {strand:'Functional Numeracy'}).length, 1);
  const groups = groupTopics(topics);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].unit, 'Listening & attention');
});

test('day keys cover the whole week', () => {
  assert.equal(dayKey(new Date('2026-12-04T12:00:00')), 'fri');
  assert.equal(dayKey(new Date('2026-12-06T12:00:00')), 'sun');
  assert.equal(dayKey(new Date('2026-12-07T12:00:00')), 'mon');
});

test('workspace wires the library, SEN Connect and the week table', () => {
  const app = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
  const vercel = readFileSync(new URL('../vercel.json', import.meta.url), 'utf8');
  const sql = readFileSync(new URL('../supabase/sen_week_plans.sql', import.meta.url), 'utf8');
  assert.match(app, /\/library/);
  assert.match(app, /\/connect/);
  assert.match(app, /window\.SenWeek/);
  assert.match(app, /sen_week_plans/);
  assert.match(vercel, /\/library/);
  assert.match(vercel, /\/sen-lessons\/:path\*/);
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /auth\.uid\(\)/);
  assert.match(sql, /to authenticated/);
  assert.match(sql, /revoke all on table public\.sen_week_plans from public, anon/);
  assert.doesNotMatch(sql, /auth\.role\(\)/);
  assert.doesNotMatch(sql, /security definer/i);
});
