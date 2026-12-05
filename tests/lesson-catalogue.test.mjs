import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildLessonCatalogue, filterLessons, findLesson, lessonLink, strandsOf, SUBJECTS} from '../public/lesson-catalogue.js';
import {act, learningHtml, resetState, effectiveYear} from '../public/learning-picker.js';

const lessons = [
  {id:'maths-y3-l001', subject:'Maths', year:3, number:1, title:'Counting in tens', url:'/lessons/Maths/Y3/a.html'},
  {id:'maths-y4-l002', subject:'Maths', year:4, number:2, title:'Fractions of amounts', url:'/lessons/Maths/Y4/b.html'},
  {id:'english-y3-l001', subject:'English', year:3, number:1, title:"Choosing 'a' or 'an'", url:'/lessons/English/Y3/c.html'},
];
const senLessons = [
  {id:'SEN-COM-001', title:'Looking and listening', strand:'Communication & Interaction', unit:'Listening & attention', emoji:'💬', url:'/sen-lessons/x.html', levels:{explore:{}, build:{}, apply:{}}},
  {id:'SEN-FEE-001', title:'Naming feelings', strand:'Feelings & Regulation', unit:'Feelings', emoji:'💛', url:'/sen-lessons/y.html', levels:{explore:{}}},
];
const cat = buildLessonCatalogue({lessons, senLessons});
const ctx = (extra = {}) => ({records:cat.lessons, summary:cat.subjects, learner:{id:'k1', name:'Sam', levels:{Maths:4}}, done:new Set(), search:'', storageKey:'', esc:s => String(s), ...extra});

test('catalogue gives one record shape for school lessons and everyday skills, with deep links', () => {
  assert.equal(cat.lessons.length, 5);
  const m = findLesson(cat.lessons, 'maths-y3-l001');
  assert.deepEqual([m.kind, m.subject, m.year, m.number, m.link], ['ks2', 'Maths', 3, 1, '/learning?lesson=maths-y3-l001']);
  const s = findLesson(cat.lessons, 'SEN-FEE-001');
  assert.deepEqual([s.kind, s.subject, s.topic, s.tiers], ['sen', 'Everyday skills', 'Feelings', ['explore']]);
  assert.equal(lessonLink('SEN-COM-001', 'build'), '/learning?lesson=SEN-COM-001&tier=build');
  assert.equal(lessonLink('SEN-COM-001', 'nonsense'), '/learning?lesson=SEN-COM-001');
});
test('every subject is listed, and empty ones are marked coming soon', () => {
  assert.deepEqual(cat.subjects.map(x => x.id), SUBJECTS.map(x => x.id));
  const by = Object.fromEntries(cat.subjects.map(x => [x.id, x]));
  assert.equal(by.Maths.count, 2); assert.equal(by.Maths.years[4], 1); assert.equal(by.Maths.status, 'ready');
  assert.equal(by.Geography.status, 'soon'); assert.equal(by.History.count, 0);
  assert.equal(by['Everyday skills'].count, 2);
});
test('filter by subject, year, strand and plain search', () => {
  assert.equal(filterLessons(cat.lessons, {subject:'Maths', year:3}).length, 1);
  assert.equal(filterLessons(cat.lessons, {subject:'Maths', q:'fractions'}).length, 1);
  assert.equal(filterLessons(cat.lessons, {q:'year 3'}).length, 2);
  assert.equal(filterLessons(cat.lessons, {subject:'Everyday skills', strand:'Feelings & Regulation'}).length, 1);
  assert.deepEqual(strandsOf(cat.lessons), ['Communication & Interaction', 'Feelings & Regulation']);
});
test('picker: tiles first, coming soon is friendly, subject and year are remembered', () => {
  resetState();
  let html = learningHtml(ctx());
  assert.match(html, /What would you like to learn, Sam\?/);
  for (const name of ['Maths', 'English', 'Science', 'Geography', 'History']) assert.ok(html.includes(`data-value="${name}"`), name);
  // The SEN lessons tile is called My Skills for children and opens the My Skills tab.
  assert.ok(html.includes('data-action="learning-kind" data-value="My Skills"') && html.includes('<h2>My Skills</h2>'));
  assert.match(html, /COMING SOON/);
  act('lp-subject', 'Geography', ctx());
  html = learningHtml(ctx());
  assert.match(html, /Geography is coming soon/);
  assert.match(html, /data-action="lp-subject" data-value="Maths"/);
  const store = new Map();
  globalThis.localStorage = {getItem:k => store.get(k) ?? null, setItem:(k, v) => store.set(k, v)};
  const c = ctx({storageKey:'k'});
  resetState();
  act('lp-subject', 'Maths', c);
  assert.equal(effectiveYear(c, 'Maths'), 4, 'learner level is the default year');
  act('lp-year', '3', c);
  resetState();
  html = learningHtml(c);
  assert.match(html, /Up next in Year 3/, 'remembered subject and year');
  assert.match(html, /data-action="open-lesson" data-value="maths-y3-l001"/);
  delete globalThis.localStorage;
});
test('picker: everyday skills offer Explore, Build and Apply and a topic area dropdown', () => {
  resetState();
  act('lp-subject', 'Everyday skills', ctx());
  const html = learningHtml(ctx());
  assert.match(html, /id="lp-strand"/);
  assert.match(html, /data-action="open-sen" data-value="SEN-COM-001\|build\|\|"/);
});
test('app wiring: two nav tiles removed, old links redirect, deep link opens a lesson', () => {
  const app = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
  const server = readFileSync(new URL('../server.mjs', import.meta.url), 'utf8');
  assert.ok(!app.includes("['/library','Lessons','book']"));
  assert.ok(!app.includes("['/connect','SEN Connect','week']"));
  assert.match(app, /get\('lesson'\)/);
  assert.match(server, /p==='\/library'\|\|p==='\/lessons'/);
  assert.match(server, /\/api\/lessons/);
  assert.match(server, /'\/lesson-catalogue\.js','\/learning-picker\.js'/);
});