// Makes the home page safe if home-animations.css / home-animations.js are ever missing (for example a dev server started before they existed).
// Run from the project root. Exact-anchor edits, safe to run twice, backs up first.
import {readFile, writeFile, mkdir, copyFile, access} from 'node:fs/promises';
import path from 'node:path';
const root = process.cwd(), backup = path.join(root, '_backup-goldensteps-port'); let failed = 0;
async function edit(file, steps, append) {
  const p = path.join(root, file); let src = await readFile(p, 'utf8'); const orig = src, eol = src.includes('\r\n') ? '\r\n' : '\n';
  for (const s of steps || []) { if (orig.includes(s.done)) { console.log('  skip', file, s.name); continue; } const n = src.split(s.find).length - 1; if (n !== 1) { console.error('  FAIL', file, s.name, n); failed++; continue; } src = src.replace(s.find, () => s.replace); console.log('  ok  ', file, s.name); }
  if (append && !orig.includes(append.done)) { src = src.replace(/\s*$/, '') + eol + append.text.replaceAll('\n', eol) + eol; console.log('  ok  ', file, 'append'); }
  if (src !== orig && !failed) { await mkdir(path.dirname(path.join(backup, 'home-harden', file)), {recursive: true}); await copyFile(p, path.join(backup, 'home-harden', file)); await writeFile(p, src); }
}
await edit('public/home.html', [{name:'decor wrapper + svg are self-contained', done:'data-gs-safe', find:'<div class="home-hero-decor" aria-hidden="true"><svg class="home-hero-svg" viewBox="0 0 1200 640" preserveAspectRatio="xMidYMid slice" focusable="false">',
  replace:'<div class="home-hero-decor" data-gs-safe aria-hidden="true" style="position:absolute;inset:0;z-index:-1;pointer-events:none;overflow:hidden;max-width:100%;max-height:100%"><svg class="home-hero-svg" width="1200" height="640" viewBox="0 0 1200 640" preserveAspectRatio="xMidYMid slice" focusable="false" style="display:block;width:100%;height:100%;max-width:100%">'}]);
await edit('public/home-animations.css', [{name:'decor behind content', done:'.home-hero-decor{position:absolute;inset:0;z-index:-1', find:'.home-hero-decor{position:absolute;inset:0;z-index:0;', replace:'.home-hero-decor{position:absolute;inset:0;z-index:-1;'}]);
await edit('public/home.css', [], {done:'.home-hero-decor{', text:`/* Homepage decorations stay inside the hero even if home-animations.css does not load. */
.home-hero-decor{position:absolute;inset:0;z-index:-1;pointer-events:none;overflow:hidden;max-width:100%;max-height:100%}
.home-hero-svg{display:block;width:100%;height:100%;max-width:100%}`});
console.log(failed ? 'FAILED' : 'done'); process.exit(failed ? 1 : 0);
