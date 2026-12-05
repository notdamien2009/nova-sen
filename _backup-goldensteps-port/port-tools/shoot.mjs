// Headless Edge screenshots through the DevTools protocol (no extra packages). Usage: node shoot.mjs <outDir> [base]
import {spawn} from 'node:child_process';import {mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';import path from 'node:path';import os from 'node:os';
const out = path.resolve(process.argv[2] || 'shots'), base = process.argv[3] || 'http://localhost:3097';
mkdirSync(out, {recursive:true});
const exe = (await import('node:fs')).existsSync('C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe') ? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe' : 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe';
const port = 9333, profile = mkdtempSync(path.join(os.tmpdir(), 'edge-gs-'));
const proc = spawn(exe, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--hide-scrollbars', '--no-first-run', '--disable-gpu', 'about:blank'], {stdio:'ignore'});
const sleep = ms => new Promise(r => setTimeout(r, ms));
let tabs; for (let i = 0; i < 40; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (tabs.length) break; } catch {} await sleep(250); }
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.addEventListener('open', r));
let id = 0; const pending = new Map(); ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } });
const blocked = [];
ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.method === 'Fetch.requestPaused') { const u = d.params.request.url; const hit = blocked.some(b => u.includes(b)); ws.send(JSON.stringify({id:++id, method: hit ? 'Fetch.fulfillRequest' : 'Fetch.continueRequest', params: hit ? {requestId:d.params.requestId, responseCode:404, responseHeaders:[{name:'Content-Type', value:'text/plain'}], body:Buffer.from('Not found').toString('base64')} : {requestId:d.params.requestId}})); } });
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({id:i, method, params})); });
const ev = async expr => (await send('Runtime.evaluate', {expression:expr, awaitPromise:true, returnByValue:true})).result?.result?.value;
let confirmed = false;
async function shot(name, url, {w = 1280, h = 900, actions = [], wait = 3500, full = true} = {}) {
  await send('Emulation.setDeviceMetricsOverride', {width:w, height:h, deviceScaleFactor:1, mobile:w < 700});
  if (!confirmed && url !== base + '/') { await send('Page.navigate', {url: base + '/who'}); await sleep(3500); await ev(`document.querySelector('.who-card[data-who=choose]')?.click()`); await sleep(1500); confirmed = true; }
  await send('Page.navigate', {url}); await sleep(wait);
  for (const a of actions) { const r = await ev(a); await sleep(700); if (r) console.log('   ', name, '->', String(r).slice(0, 120)); }
  let height = h; if (full) height = Math.min(await ev('Math.max(document.documentElement.scrollHeight,document.body.scrollHeight)'), 6000);
  const res = await send('Page.captureScreenshot', {format:'png', clip:{x:0, y:0, width:w, height, scale:1}, captureBeyondViewport:true});
  writeFileSync(path.join(out, name + '.png'), Buffer.from(res.result.data, 'base64')); console.log('saved', name);
}
await send('Page.enable'); await send('Runtime.enable');
const click = sel => `(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return 'NOT FOUND: '+${JSON.stringify(sel)};e.click();return ''})()`;
const clickText = (sel, text) => `(()=>{const e=[...document.querySelectorAll(${JSON.stringify(sel)})].find(x=>x.textContent.trim().startsWith(${JSON.stringify(text)}));if(!e)return 'NOT FOUND: '+${JSON.stringify(text)};e.click();return ''})()`;
async function block404(...parts) { blocked.push(...parts); await send('Fetch.enable', {patterns:[{urlPattern:'*'}]}); }
const cases = JSON.parse(process.env.GS_CASES || '[]');
const defs = {
  'home-strip': () => shot('home-strip-desktop', base + '/', {wait:4500}),
  'home-strip-m': () => shot('home-strip-mobile', base + '/', {w:390, h:800, wait:4500}),
  'nav-logo': () => shot('nav-logo-desktop', base + '/my-day', {full:false, h:520}),
  'nav-logo-m': () => shot('nav-logo-mobile', base + '/my-day', {w:390, h:700, full:false}),
  'my-skills': () => shot('my-skills-desktop', base + '/learning', {actions:[clickText('button[data-action="learning-kind"]', 'My Skills')]}),
  'my-skills-m': () => shot('my-skills-mobile', base + '/learning', {w:390, h:800, actions:[clickText('button[data-action="learning-kind"]', 'My Skills')]}),
  'learning-tiles': () => shot('learning-tiles-desktop', base + '/learning'),
  'practice': () => shot('practice-desktop', base + '/practice'),
  'practice-m': () => shot('practice-mobile', base + '/practice', {w:390, h:800}),
  'parent-top': () => shot('parent-top-desktop', base + '/parent', {full:false, h:1000}),
  'parent-top-m': () => shot('parent-top-mobile', base + '/parent', {w:390, h:900, full:false}),
  'parent-lib-sp': () => shot('parent-library-spelling', base + '/parent', {full:false, h:2700, actions:[`document.getElementById('lesson-library')?.scrollIntoView();''`, clickText('button[data-action="gl-lib-tab"]', 'Spelling'), `document.getElementById('lesson-library')?.scrollIntoView();''`]}),
  'parent-lib-ts': () => shot('parent-library-times', base + '/parent', {full:false, h:2700, actions:[`document.getElementById('lesson-library')?.scrollIntoView();''`, clickText('button[data-action="gl-lib-tab"]', 'Times Tables'), `document.getElementById('lesson-library')?.scrollIntoView();''`]}),
  'parent-lib': () => shot('parent-library-sen-desktop', base + '/parent', {full:false, h:2700, actions:[`document.getElementById('lesson-library')?.scrollIntoView();''`]}),
  'parent-lib-m': () => shot('parent-library-mobile', base + '/parent', {w:390, h:900, full:false, actions:[`document.getElementById('lesson-library')?.scrollIntoView();''`]}),
  'parent-lib-add': () => shot('parent-library-added', base + '/parent', {full:false, h:2700, actions:[`document.getElementById('lesson-library')?.scrollIntoView();''`, clickText('button[data-action="gl-lib-day"]', 'Tue'), click('button[data-action="gl-lib-add"]'), `document.getElementById('lesson-library')?.scrollIntoView();''`]}),
  'parent-lib-fun': () => shot('parent-library-fun', base + '/parent', {full:false, h:2700, actions:[`document.getElementById('lesson-library')?.scrollIntoView();''`, clickText('button[data-action="gl-lib-tab"]', 'Fun Packs'), `document.getElementById('lesson-library')?.scrollIntoView();''`]}),
  'home-404': async () => { await block404('home-animations.css', 'home-animations.js'); await shot('home-anim-both-404-desktop', base + '/', {wait:3500}); await shot('home-anim-both-404-mobile', base + '/', {w:390, h:800, wait:3500}); blocked.length = 0; await block404('home-animations.css'); await shot('home-anim-css-404-desktop', base + '/', {wait:3500}); blocked.length = 0; await block404('home-animations.js'); await shot('home-anim-js-404-desktop', base + '/', {wait:3500}); blocked.length = 0; await send('Fetch.disable'); },
  'fun-tab': () => shot('fun-packs-tab', base + '/learning', {actions:[clickText('button[data-action="learning-kind"]', 'Fun Packs')]}),
};
for (const c of (cases.length ? cases : Object.keys(defs))) { try { await defs[c](); } catch (e) { console.log('FAILED', c, e.message); } }
ws.close(); proc.kill();
process.exit(0);

