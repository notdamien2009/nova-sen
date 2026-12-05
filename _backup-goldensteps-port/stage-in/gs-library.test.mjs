import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {buildLessonCatalogue} from '../public/lesson-catalogue.js';
import G, {nextInList, orderedTimesTables, skillsHtml, practiceHtml, libraryHtml, libraryTabs, act, resetState, getState, CHILD_LABEL, PARENT_LABEL} from '../public/skills-library.js';
const root = new URL('../', import.meta.url), read = f => readFile(new URL(f, root), 'utf8');
const sen = [
  {id:'SEN-COM-001', title:'Looking and listening', strand:'Communication & Interaction', unit:'Listening & attention', emoji:'💬', url:'/sen-lessons/a.html', levels:{explore:{}, build:{}, apply:{}}},
  {id:'SEN-FEE-002', title:'Taking turns', strand:'Feelings & Regulation', unit:'Turns', emoji:'🎲', url:'/sen-lessons/b.html', levels:{explore:{}, build:{}}},
];
const lessons = [{id:'maths-y3-l001', subject:'Maths', year:3, number:1, title:'Counting', url:'/lessons/m.html'}];
const cat = buildLessonCatalogue({lessons, senLessons: sen});
const extras = [{id:'NOVA-Times-Tables-Y3-Y4.html', title:'NOVA Times Tables Y3 Y4'}, {id:'NOVA-Times-Tables-Y5-Y6.html', title:'NOVA Times Tables Y5 Y6'}];
const ctx = (over = {}) => ({records:cat.lessons, fun:[{id:'fun-y3-l001', year:3, number:1, title:'NOVA Kids Fun Pack — FUN-Y3-L001 — Spot the difference'}], extras, spelling:[], learner:{id:'sam', name:'Sam', levels:{Maths:3}}, done:new Set(), senRecords:cat.lessons, ...over});
const BANNED = /special kids|disabled|low ability|remedial/i;

test('next lesson is the first one not done yet, with its place in the list', () => {
  const n = nextInList(sen, new Set(['SEN-COM-001']));
  assert.equal(n.item.id, 'SEN-FEE-002'); assert.deepEqual([n.index, n.total, n.finished], [2, 2, 1]);
  assert.equal(nextInList(sen, new Set(sen.map(x => x.id))).item, null);
  assert.equal(orderedTimesTables(extras, 3)[0].id, extras[0].id); assert.equal(orderedTimesTables(extras, 5)[0].id, extras[1].id);
});

test('My Skills tab: child wording, Open activity, topic filter and level choice', () => {
  resetState();
  const html = skillsHtml(ctx());
  assert.match(html, /My Skills/); assert.doesNotMatch(html, BANNED); assert.doesNotMatch(html, /Everyday skills<\/h2>/);
  assert.equal((html.match(/Open activity/g) || []).length >= 3, true); // next card + one per lesson
  assert.match(html, /data-gl-select="skills-strand"/); assert.match(html, /Lesson 1 of 2/);
  assert.match(html, /data-action="open-sen" data-value="SEN-COM-001\|explore\|\|"/);
  getState().skills.tier; // state is readable
});

test('Spelling & Times Tables page: picture cards, next pack, honest empty spelling card', () => {
  const html = practiceHtml(ctx({done:new Set([extras[0].id])}));
  assert.match(html, /\/art\/times-tables\.png/); assert.match(html, /\/art\/spelling\.png/); assert.match(html, /\/art\/my-skills\.png/);
  assert.match(html, /Pack 2 of 2/); assert.match(html, /href="\/spelling"/); assert.doesNotMatch(html, /on their way/); assert.doesNotMatch(html, BANNED);
});

test('Parent library: SEN lessons tab first, KS2 and packs, browse only, no empty subjects', () => {
  resetState();
  const html = libraryHtml(ctx());
  const tabs = libraryTabs(ctx()).map(t => t.label);
  assert.equal(tabs[0], PARENT_LABEL); assert.ok(tabs.includes('Maths') && tabs.includes('Fun Packs') && tabs.includes('Times Tables'));
  assert.ok(!tabs.includes('Geography') && !tabs.includes('History')); // no lessons yet, so no empty tab
  assert.doesNotMatch(html, /Add to timetable|Add the .* pack|gl-lib-add|gl-lib-day|gl-lib-pack/); assert.match(html, /Open activity/); assert.match(html, /Browse every lesson/); assert.match(html, /id="lesson-library"/); assert.doesNotMatch(html, BANNED);
  const tracked = libraryHtml(ctx({done:new Set(['SEN-COM-001'])})); assert.match(tracked, /✓ Done/); assert.match(tracked, /Up next/);
  assert.doesNotMatch(html, /My Skills/); // parents see "SEN lessons"
  assert.equal(CHILD_LABEL, 'My Skills');
});

test('labels', () => { assert.equal(G.PARENT_LABEL, 'SEN lessons'); assert.equal(typeof G.addToTimetable, 'undefined'); });

test('wiring: files are served, built, routed and the home strip and logo are in', async () => {
  const [server, build, vercel, app, home, index, sw, vb] = await Promise.all(['server.mjs', 'scripts/build-vercel.mjs', 'vercel.json', 'public/app.js', 'public/home.html', 'public/index.html', 'public/sen-week.js', 'tests/vercel-build.test.mjs'].map(read));
  assert.ok(server.includes('(?:svg|png)')); assert.match(server, /'\/skills-library\.js'/); assert.match(server, /'\/gs-library\.css'/); assert.match(server, /'\/practice'/);
  assert.match(build, /'skills-library\.js'/); assert.match(build, /'gs-library\.css'/); assert.match(build, /'learning','practice'/); assert.match(vb, /'skills-library\.js'/);
  assert.ok(JSON.parse(vercel).rewrites.some(x => x.source === '/practice' && x.destination === '/workspace.html'));
  assert.match(index, /\/gs-library\.css/); assert.match(sw, /import '\.\/skills-library\.js'/);
  assert.match(app, /nav-brand-img/); assert.match(app, /\['Lessons','My Skills','Fun Packs','Times Tables'\]/); assert.match(app, /'\/practice':practice/); assert.match(app, /\$\{parentLibrary\(\)\}/);
  assert.match(home, /value-stats/); assert.doesNotMatch(home, BANNED);
  // honest numbers: the strip never claims more than the library holds (100 SEN topics x 3 levels, 1,283 KS2 lessons, 200 Fun Packs on 5 Dec 2026)
  assert.match(home, /100 SEN lessons, 300 activities/); assert.match(home, /1,200\+ KS2 lessons/); assert.match(home, /200 Fun Pack lessons/);
});
