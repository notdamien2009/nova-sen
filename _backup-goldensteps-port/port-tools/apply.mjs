// Port of the Golden Steps library work into nova-sen. Run from the project root: node apply.mjs [--dry]
// Every edit is an exact-anchor replace on the CURRENT file. It refuses to touch a file if an anchor is missing or ambiguous,
// and skips an edit that is already applied, so it is safe to run twice.
import {readFile, writeFile, mkdir, copyFile, access} from 'node:fs/promises';
import path from 'node:path';
const root = process.cwd(), dry = process.argv.includes('--dry');
const backup = path.join(root, '_backup-goldensteps-port');
const read = f => readFile(path.join(root, f), 'utf8');
const exists = f => access(path.join(root, f)).then(() => true, () => false);
let failed = 0;
async function edit(file, steps) {
  let src = await read(file), changed = 0;
  const orig = src, eol = src.includes('\r\n') ? '\r\n' : '\n';
  for (const s of steps) {
    const n = src.split(s.find).length - 1;
    if (s.done && orig.includes(s.done)) { console.log(`  skip (already) ${file}: ${s.name}`); continue; }
    const want = s.count || 1;
    if (n !== want) { console.error(`  FAIL ${file}: ${s.name}: anchor found ${n}x, expected ${want}`); failed++; continue; }
    src = src.split(s.find).join(s.replace.replaceAll('\n', eol)); changed++; console.log(`  ok   ${file}: ${s.name}`);
  }
  if (changed && !dry && !failed) {
    await mkdir(path.join(backup, path.dirname(file)), {recursive: true});
    if (!(await exists(path.join('_backup-goldensteps-port', file)))) await copyFile(path.join(root, file), path.join(backup, file));
    await writeFile(path.join(root, file), src);
  }
}

/* ---------------- public/app.js ---------------- */
const APP_FUNCS = await readFile(new URL('./app-funcs.txt', import.meta.url), 'utf8');
await edit('public/app.js', [
  {name:'route /practice', done:"'/practice':'Spelling & Times Tables'", find:"'/learning':'My Learning','/games':'My Games'", replace:"'/learning':'My Learning','/practice':'Spelling & Times Tables','/games':'My Games'"},
  {name:'hero art /practice', done:"'/practice':'learning'", find:"'/learning':'learning','/games':'sensory'", replace:"'/learning':'learning','/practice':'learning','/games':'sensory'"},
  {name:'Golden Steps nav logo', done:"nav-brand-img", find:">${icon(ic)}<span>${esc(n)}</span>${current===href?'<span class=\"nav-dot\">", replace:">${ic==='steps'?'<img class=\"ico nav-brand-img\" src=\"/art/golden-steps-128.png\" width=\"28\" height=\"28\" alt=\"\">':icon(ic)}<span>${esc(n)}</span>${current===href?'<span class=\"nav-dot\">"},
  {name:'new functions', done:'function learningSkills(', find:'function learningClassic(){', replace:APP_FUNCS + 'function learningClassic(){'},
  {name:'learning(): My Skills tab', done:"if(filter.kind==='My Skills')return learningSkills();", find:'function learning(){const P=window.LearningPicker', replace:"function learning(){if(filter.kind==='My Skills')return learningSkills();const P=window.LearningPicker"},
  {name:'picker tabs', done:"LEARNING_TABS.map(k=>action(k,'learning-kind',`button ${k===filter.kind?", find:"['Lessons','Fun Packs','Times Tables'].map(k=>action(k,'learning-kind',`button ${k==='Lessons'?'primary':'secondary'}`,k))", replace:"LEARNING_TABS.map(k=>action(k,'learning-kind',`button ${k===filter.kind?'primary':'secondary'}`,k))"},
  {name:'classic tabs', done:"LEARNING_TABS.map(k=>action(k,'learning-kind',`button ${kind===k?", find:"['Lessons','Fun Packs','Times Tables'].map(k=>action(k,'learning-kind',`button ${kind===k?'primary':'secondary'}`,k))", replace:"LEARNING_TABS.map(k=>action(k,'learning-kind',`button ${kind===k?'primary':'secondary'}`,k))"},
  {name:'practice link on My Learning', done:"link('/practice','Spelling & Times Tables','button secondary')}</div>`);const tabs=`<div class=\"tabs\" role=\"group\" aria-label=\"Learning library type\">${LEARNING_TABS.map(k=>action(k,'learning-kind',`button ${k===", count:2,
    find:"${link('/parent','Change learning levels','button secondary')}</div>`);const tabs=", replace:"${link('/parent','Change learning levels','button secondary')}${link('/practice','Spelling & Times Tables','button secondary')}</div>`);const tabs="},
  {name:'pack card pictures', done:'packThumb(kind)', find:'<article class="next-lesson"><span class="day-symbol ${kind===\'Lessons\'?l.subject.toLowerCase():\'\'}">${icon(done.has(l.id)?\'check\':\'book\')}</span>', replace:'<article class="next-lesson">${kind===\'Fun Packs\'||kind===\'Times Tables\'?packThumb(kind):`<span class="day-symbol ${kind===\'Lessons\'?l.subject.toLowerCase():\'\'}">${icon(done.has(l.id)?\'check\':\'book\')}</span>`}'},
  {name:'page /practice', done:"'/practice':practice", find:"'/learning':learning,'/games':gamePage", replace:"'/learning':learning,'/practice':practice,'/games':gamePage"},
  {name:'Parent Hub library', done:'${parentLibrary()}', find:"${routinePlanner()}${section('Personalised learning plan'", replace:"${routinePlanner()}${parentLibrary()}${section('Personalised learning plan'"},
  {name:'click actions', done:"case 'gl-lib-add':", find:"case 'learning-kind':filter.kind=v;", replace:"case 'gl-skill-tier':case 'gl-skill-more':case 'gl-skills-tab':case 'gl-practice-open':case 'gl-lib-tab':case 'gl-lib-day':case 'gl-lib-more':case 'gl-lib-add':case 'gl-lib-pack':window.GsLibrary?.act(act,v,gsHost());break;case 'learning-kind':filter.kind=v;"},
  {name:'select changes', done:'dataset?.glSelect', find:"if(t.id==='lp-strand'&&window.LearningPicker){", replace:"if(t.dataset?.glSelect&&window.GsLibrary){window.GsLibrary.select(t.dataset.glSelect,t.value,gsHost());return;}if(t.id==='lp-strand'&&window.LearningPicker){"},
  {name:'typing', done:'dataset?.glInput', find:"if(e.target.id==='search'){", replace:"if(e.target.dataset?.glInput&&window.GsLibrary){window.GsLibrary.input(e.target,gsHost());return;}if(e.target.id==='search'){"},
  {name:'note SEN opened', done:'gsNoteOpened(topic)', find:"openSenLesson(topic,tier,slot,date);break;}case 'dev-open-lesson'", replace:"if(!slot)gsNoteOpened(topic);openSenLesson(topic,tier,slot,date);break;}case 'dev-open-lesson'"},
]);

/* ---------------- lesson catalogue label + picker tile ---------------- */
await edit('public/lesson-catalogue.js', [
  {name:'child label My Skills', done:"label: 'My Skills'", find:"{id: 'Everyday skills', slug: 'everyday', label: 'Everyday skills',", replace:"{id: 'Everyday skills', slug: 'everyday', label: 'My Skills',"},
]);
await edit('public/learning-picker.js', [
  {name:'My Skills tile opens the tab', done:'data-value="My Skills"', find:'<button type="button" class="subject-tile ${TONES[i % TONES.length]} ${soon ? \'is-soon\' : \'\'}" data-action="lp-subject" data-value="${e(s.id)}">${pic}',
   replace:'<button type="button" class="subject-tile ${TONES[i % TONES.length]} ${soon ? \'is-soon\' : \'\'}" ${s.kind === \'sen\' ? \'data-action="learning-kind" data-value="My Skills"\' : `data-action="lp-subject" data-value="${e(s.id)}"`}>${pic}'},
  {name:'My Skills tile picture', done:'/art/my-skills.png', find:"ctx.artwork(s.slug, 'subject-art') : `<span class=\"lp-emoji lp-big\" aria-hidden=\"true\">${e(s.emoji)}</span>`;", replace:"ctx.artwork(s.slug, 'subject-art') : s.kind === 'sen' ? '<img class=\"subject-art\" src=\"/art/my-skills.png\" width=\"320\" height=\"200\" alt=\"\" loading=\"lazy\">' : `<span class=\"lp-emoji lp-big\" aria-hidden=\"true\">${e(s.emoji)}</span>`;"},
]);
await edit('public/sen-week.js', [
  {name:'load skills-library', done:"import './skills-library.js';", find:"import './learning-picker.js';", replace:"import './learning-picker.js';\nimport './skills-library.js';"},
]);
await edit('public/index.html', [
  {name:'stylesheet', done:'/gs-library.css', find:'<link rel="stylesheet" href="/visual-experience.css">', replace:'<link rel="stylesheet" href="/visual-experience.css"><link rel="stylesheet" href="/gs-library.css">'},
]);

/* ---------------- home page strip ---------------- */
await edit('public/home.html', [
  {name:'stats strip', done:'class="wrap value-strip value-stats"', find:'<span><b aria-hidden="true">✓</b> Parent-led decisions</span></div></section>',
   replace:'<span><b aria-hidden="true">✓</b> Parent-led decisions</span></div>\n<div class="wrap value-strip value-stats" aria-label="What is inside"><span><b aria-hidden="true">★</b> 100 SEN lessons, 300 activities</span><span><b aria-hidden="true">★</b> 1,200+ KS2 lessons</span><span><b aria-hidden="true">★</b> 200 Fun Pack lessons</span><span><b aria-hidden="true">★</b> Routine Studio</span></div></section>'},
]);

/* ---------------- server, vercel, build, tests ---------------- */
await edit('tests/lesson-catalogue.test.mjs', [
  {name:'picker test: SEN tile is My Skills', done:"data-value=\"My Skills\"", find:"for (const name of ['Maths', 'English', 'Science', 'Geography', 'History', 'Everyday skills']) assert.ok(html.includes(`data-value=\"${name}\"`), name);",
   replace:"for (const name of ['Maths', 'English', 'Science', 'Geography', 'History']) assert.ok(html.includes(`data-value=\"${name}\"`), name);\n  // The SEN lessons tile is called My Skills for children and opens the My Skills tab.\n  assert.ok(html.includes('data-action=\"learning-kind\" data-value=\"My Skills\"') && html.includes('<h2>My Skills</h2>'));"},
]);

await edit('server.mjs', [
  {name:'art png allowed', done:'svg|png', find:"/^\\/art\\/[a-z0-9-]+\\.svg$/.test(p)", replace:"/^\\/art\\/[a-z0-9-]+\\.(?:svg|png)$/.test(p)"},
  {name:'route /practice', done:"'/learning','/practice'", find:"'/learning','/games','/golden-steps'", replace:"'/learning','/practice','/games','/golden-steps'"},
  {name:'static files', done:"'/skills-library.js'", find:"'/learning-picker.js',", replace:"'/learning-picker.js','/skills-library.js','/gs-library.css',"},
]);
await edit('scripts/build-vercel.mjs', [
  {name:'appRoutes practice', done:"'learning','practice'", find:"'learning','games'", replace:"'learning','practice','games'"},
  {name:'static files', done:"'skills-library.js'", find:"'learning-picker.js',", replace:"'learning-picker.js','skills-library.js','gs-library.css',"},
]);
await edit('tests/vercel-build.test.mjs', [
  {name:'static files', done:"'skills-library.js'", find:"'learning-picker.js',", replace:"'learning-picker.js','skills-library.js','gs-library.css',"},
]);
if (await exists('vercel.json')) {
  const v = await read('vercel.json');
  if (!v.includes('"/practice"')) {
    const j = JSON.parse(v), i = j.rewrites.findIndex(x => x.source === '/learning');
    if (i < 0) { console.error('  FAIL vercel.json: no /learning rewrite'); failed++; }
    else if (!dry && !failed) {
      j.rewrites.splice(i + 1, 0, {source: '/practice', destination: '/workspace.html'});
      await mkdir(path.join(backup), {recursive: true}); await copyFile(path.join(root, 'vercel.json'), path.join(backup, 'vercel.json'));
      const indent = /\n( +)"/.exec(v)?.[1].length || 2;
      await writeFile(path.join(root, 'vercel.json'), JSON.stringify(j, null, indent).replaceAll('\n', v.includes('\r\n') ? '\r\n' : '\n') + (v.endsWith('\n') ? (v.includes('\r\n') ? '\r\n' : '\n') : '')); console.log('  ok   vercel.json: /practice rewrite');
    }
  } else console.log('  skip (already) vercel.json');
}
console.log(failed ? `\n${failed} edit(s) FAILED, nothing written for the files above that failed.` : dry ? '\nDry run OK.' : '\nAll edits applied.');
process.exit(failed ? 1 : 0);
