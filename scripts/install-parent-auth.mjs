// Applies guarded edits to the current repository; no wholesale replacement of existing application files.
import {readFile,writeFile,copyFile,access} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const root=fileURLToPath(new URL('..',import.meta.url));
const edits=new Map();
async function read(p){return edits.get(p)??await readFile(path.join(root,p),'utf8');}
async function change(p,fn){const old=await read(p);const next=fn(old);edits.set(p,next);}
function replace(s,old,next){if(s.includes(next))return s;if(!s.includes(old))throw Error('Source changed; expected: '+old.slice(0,130));return s.replace(old,next);}
const authScripts='<script src="/supabase-browser.js"></script><script src="/account.js"></script><script src="/account-sync.js"></script>';
await change('public/index.html',s=>replace(s,'<script type="module" src="/app.js"></script>',authScripts+'<script type="module" src="/account-gate.js"></script>').replace('<body>','<body data-account-entry="workspace">'));
await change('public/today-board.html',s=>{if(s.includes('/account-gate.js'))return s;const t=s.replace(/<body(?=[\s>])/,'<body data-account-entry="board"');if(t===s)throw Error('Missing Today Board body');const r=t.replace(/<script\b[^>]*src=["'](?:\/|\.\/)?today-board\.js["'][^>]*><\/script>/,authScripts+'<script type="module" src="/account-gate.js"></script>');if(r===t)throw Error('Missing Today Board module');return r;});
await change('public/app.js',s=>{
 s=replace(s,"const key='nova-sen:family:v2';","const key=window.NovaAccount.key('nova-sen:family:v2');");
 if(s.includes("localStorage.getItem('routine-studio:v1:state')"))s=s.replaceAll("localStorage.getItem('routine-studio:v1:state')","localStorage.getItem(window.NovaAccount.key('routine-studio:v1:state'))");else if(!s.includes("localStorage.getItem(window.NovaAccount.key('routine-studio:v1:state'))"))throw Error('Missing routine storage reads');
 s=replace(s,"localStorage.setItem(key,JSON.stringify(state));storeOK=true","localStorage.setItem(key,JSON.stringify(state));window.NovaAccount.sync?.mark();storeOK=true");
 s=replace(s,"e.key==='routine-studio:v1:state'","e.key===window.NovaAccount.key('routine-studio:v1:state')");
 s=replace(s,"${link('/settings','Display','button subtle','settings')}</div>","${link('/settings','Display','button subtle','settings')}<a href=\"/account\" class=\"button secondary\">Parent account</a></div>");
 s=replace(s,'Saved on this device only · No account connected','Signed-in family · Local data · Optional cloud sync');
 s=replace(s,'This is a local development preview, not a secure parent account. Use nicknames and test data only. The parent area is not access-controlled until authentication is added.','Signed-in parent account. Use nicknames and test data during preview. Manage your account and automatic cloud sync from Parent account.');
 s=replace(s,'Switch between separate local learner records.','Switch between learner records in your signed-in family workspace.');return s;
});
await change('public/today-board-model.js',s=>{for(const [n,k] of [['STORAGE_KEY','nova:classroom-board:v1'],['STUDIO_KEY','routine-studio:v1:state']])s=replace(s,`export const ${n} = '${k}';`,`export const ${n} = typeof window==='undefined' ? '${k}' : window.NovaAccount.key('${k}');`);return s;});
await change('public/today-board.js',s=>replace(replace(s,"const familyKey = 'nova-sen:family:v2';","const familyKey = window.NovaAccount.key('nova-sen:family:v2');"),'localStorage.setItem(STORAGE_KEY,JSON.stringify(board));','localStorage.setItem(STORAGE_KEY,JSON.stringify(board));window.NovaAccount.sync?.mark();'));
await change('sen/routine-studio-v2/lib/storage.ts',s=>{if(!s.includes('import { accountStorageKey }'))s='import { accountStorageKey } from "./nova-account-storage";\n'+s;s=replace(s,'window.localStorage.getItem(STORAGE_KEY)','window.localStorage.getItem(accountStorageKey(STORAGE_KEY))');return replace(s,'window.localStorage.setItem(STORAGE_KEY, JSON.stringify(s))','window.localStorage.setItem(accountStorageKey(STORAGE_KEY), JSON.stringify(s)); (window as Window & { NovaAccount?: {sync?: {mark:()=>void}} }).NovaAccount?.sync?.mark()');});
for(const [file,needle,repl] of [
 ['sen/routine-studio-v2/app/studio/page.tsx','return <div id="main"><NovaStudioControls /><StudioApp /></div>;','return <NovaAccountGate><div id="main"><NovaStudioControls /><StudioApp /></div></NovaAccountGate>;'],
 ['sen/routine-studio-v2/app/print/page.tsx','return <PrintView />;','return <NovaAccountGate><PrintView /></NovaAccountGate>;']])await change(file,s=>{if(!s.includes('import NovaAccountGate'))s='import NovaAccountGate from "../../components/NovaAccountGate";\n'+s;return replace(s,needle,repl);});
await change('sen/routine-studio-v2/lib/profile-access.ts',s=>{if(!s.includes('import { accountStorageKey }'))s='import { accountStorageKey } from "./nova-account-storage";\n'+s;s=replace(s,'window.localStorage.getItem(FAMILY_ACCESS_KEY)','window.localStorage.getItem(accountStorageKey(FAMILY_ACCESS_KEY))');return replace(s,'motion: p.motion === true,','motion: p.motion === true && !["calm", "focus"].includes(p.experience),');});
await change('sen/routine-studio-v2/components/StudioApp.tsx',s=>{if(!s.includes('import { accountStorageKey }'))s=s.replace('import Link from "next/link";','import Link from "next/link";\nimport { accountStorageKey } from "../lib/nova-account-storage";');return replace(s,'event.key === FAMILY_ACCESS_KEY || event.key === null','event.key === accountStorageKey(FAMILY_ACCESS_KEY) || event.key === null');});
// Do not load an old unscoped routine theme before the verified account mounts.
await change('sen/routine-studio-v2/app/layout.tsx',s=>{if(s.includes('const themeScript = ``;'))return s;const next=s.replace(/const themeScript = `[^`]*`;/,'const themeScript = ``;');if(next===s)throw Error('Missing Studio theme script');return next;});
await change('server.mjs',s=>{s=replace(s,"if(p==='/sign-in'){res.writeHead(302,{Location:'/my-day'});return res.end();}","if(p==='/sign-in'||p==='/account'||p==='/login')return send(res,req,publicDir,'account.html');");s=replace(s,"'/today-board-model.js'].includes(p)","'/today-board-model.js','/account.js','/account-page.js','/account-gate.js','/account-sync.js','/account.css','/supabase-browser.js'].includes(p)");return s;});
await change('scripts/build-vercel.mjs',s=>replace(s,"'today-board-model.js'])await copy","'today-board-model.js','account.html','account.js','account-page.js','account-gate.js','account-sync.js','account.css','supabase-browser.js'])await copy"));
await change('vercel.json',s=>{const j=JSON.parse(s);j.redirects=j.redirects.filter(x=>x.source!='/sign-in');j.rewrites=j.rewrites.filter(x=>x.source!=='/login');for(const r of ['/sign-in','/account','/login'])if(!j.rewrites.some(x=>x.source===r))j.rewrites.unshift({source:r,destination:'/account.html'});return JSON.stringify(j,null,2)+'\n';});
await change('tests/app.test.mjs',s=>replace(s,'window:{addEventListener(){},scrollTo(){}}','window:{NovaAccount:{key:k=>k},addEventListener(){},scrollTo(){}}'));
await change('tests/vercel-build.test.mjs',s=>replace(s,"'today-board-model.js'])await put","'today-board-model.js','account.html','account.js','account-page.js','account-gate.js','account-sync.js','account.css','supabase-browser.js'])await put"));
// Preserve approved app components; insert illustration and per-learner display options.
await change('public/index.html',s=>replace(s,'<link rel="stylesheet" href="/style.css">','<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/visual-experience.css">'));
await change('public/home.html',s=>{
 s=replace(s,'<link rel="stylesheet" href="/home.css">','<link rel="stylesheet" href="/home.css"><link rel="stylesheet" href="/visual-home.css">');
 s=replace(s,'Local preview · Sign in currently opens the workspace without an account.','Family testing preview · Create a parent account to enter your workspace.');
 const worlds=`<section class="wrap visual-worlds" id="visual-worlds"><span class="eyebrow">A CONNECTED FAMILY SPACE</span><h2>Four places to find your own rhythm.</h2><div class="world-grid">${[['routine','Golden Steps','Picture routines for familiar transitions.','#routines'],['learning','My Learning','Choose the right working level.','#learning'],['sensory','Sensory Play','Explore colour, sound and movement.','#play'],['parent','Parent Hub','Plan, organise and record small steps.','#parents']].map(([id,title,desc,href])=>`<a class="world-card" href="${href}"><img src="/art/${id}.svg" alt="" width="320" height="200" loading="lazy"><strong>${title}</strong><p>${desc}</p></a>`).join('')}</div></section>`;
 if(!s.includes('id="visual-worlds"'))s=replace(s,'<section id="routines"',worlds+'<section id="routines"');return s;
});
await change('public/app.js',s=>{
 const helper=`const artwork=(id,cls='hero-illustration')=>/^[a-z0-9-]+$/.test(String(id))?\`<img class="\${cls}" src="/art/\${id}.svg" width="320" height="200" alt="" loading="lazy">\`:'';`;
 if(!s.includes('const artwork='))s=replace(s,'const nav=[',helper+'\nconst nav=[');
 // Append art to the common hero (not all headings or lesson contents).
 s=replace(s,'${extra}</div></header>`','${extra}</div>${artwork(({\'/learning\':\'learning\',\'/games\':\'sensory\',\'/quiet\':\'quiet\',\'/calendar\':\'calendar\',\'/parent\':\'parent\',\'/settings\':\'routine\',\'/progress\':\'my-day\',\'/golden-steps\':\'routine\'})[current]||\'my-day\')}</header>`');
 s=replace(s,'<div class="day-count"><span class="eyebrow">TODAY’S SMALL STEPS','${artwork(\'my-day\')}<div class="day-count"><span class="eyebrow">TODAY’S SMALL STEPS');
 s=replace(s,'<span class="subject-icon">${icon([\'chart\',\'book\',\'sun\',\'clock\',\'day\'][i])}</span>','${artwork(sub.toLowerCase(),\'subject-art\')}');
 s=replace(s,'<span class="feature-icon">${icon(g.category===\'Quiet & sensory\'?\'quiet\':g.category===\'Everyday skills\'?\'steps\':g.category===\'Communication & feelings\'?\'book\':\'game\')}</span>','${artwork(g.id,\'game-art\')}');
 s=replace(s,'<span class="slot-number">${String(i+1).padStart(2,\'0\')}</span>','<span class="slot-number">${String(i+1).padStart(2,\'0\')}</span>${artwork(l.subject.toLowerCase(),\'lesson-art\')}');
 s=replace(s,"const effectiveMotion=p=>p.motion===true", "const effectiveMotion=p=>!['calm','focus'].includes(p.experience)&&p.motion===true");
 s=replace(s,"function applyPrefs(){const p=profile();","function applyPrefs(){const p=profile();document.documentElement.dataset.experience=['explore','calm','focus'].includes(p.experience)?p.experience:'explore';");
 const choices=`<fieldset><legend>Visual experience</legend><div class="display-options">\${[['explore','Explore','Colourful illustrations and full layout.'],['calm','Calm','Muted artwork and no decorative movement.'],['focus','Focus','Larger cards and fewer decorative details.']].map(([v,n,d])=>\`<label class="display-choice"><input type="radio" name="experience" value="\${v}" \${(p.experience||'explore')===v?'checked':''}><strong>\${n}</strong><small>\${d}</small></label>\`).join('')}</div></fieldset>`;
 s=replace(s,'<form id="settings-form" class="panel settings-panel"><fieldset>', '<form id="settings-form" class="panel settings-panel">'+choices+'<fieldset>');
 s=replace(s,"case 'settings-form':p.theme=val('theme');","case 'settings-form':p.experience=['explore','calm','focus'].includes(val('experience'))?val('experience'):'explore';p.theme=val('theme');");
 s=replace(s,"{theme:'cream',font:100,spacing:false,motion:false,audio:false,gameAudio:false,accessVersion:1}","{theme:'cream',font:100,spacing:false,motion:false,audio:false,gameAudio:false,accessVersion:1,experience:'explore'}");
 s=replace(s,'<span>Signed-in family · Local data · Optional cloud sync</span>','<span class="cloud-badge" id="nova-sync-status">${window.NovaAccount.sync?.read()?.conflict?\'Cloud conflict — open Parent account\':window.NovaAccount.sync?.read()?.enabled?(window.NovaAccount.sync?.read()?.dirty?\'Saved locally · waiting for cloud\':\'Cloud sync enabled\'):\'Saved locally · Cloud sync off\'}</span>');
 return s;
});
await change('server.mjs',s=>{
 s=replace(s,"'/account-sync.js','/account.css','/supabase-browser.js'].includes(p)","'/account-sync.js','/account.css','/supabase-browser.js','/visual-experience.css','/visual-home.css','/visual-studio.css'].includes(p)");
 s=replace(s,"if(p==='/')return send(res,req,publicDir,'home.html');","if(/^\\/art\\/[a-z0-9-]+\\.svg$/.test(p))return send(res,req,publicDir,p.slice(1));if(p==='/')return send(res,req,publicDir,'home.html');");return s;
});
await change('scripts/build-vercel.mjs',s=>{
 s=replace(s,"'account-sync.js','account.css','supabase-browser.js'])await copy","'account-sync.js','account.css','supabase-browser.js','visual-experience.css','visual-home.css','visual-studio.css'])await copy");
 s=replace(s,"await copy(path.join(publicDir,'home.html'),path.join(dist,'index.html'));","if(requireComplete)await copy(path.join(publicDir,'art'),path.join(dist,'art'));\n await copy(path.join(publicDir,'home.html'),path.join(dist,'index.html'));");return s;
});
await change('tests/vercel-build.test.mjs',s=>replace(s,"'account-sync.js','account.css','supabase-browser.js'])await put","'account-sync.js','account.css','supabase-browser.js','visual-experience.css','visual-home.css','visual-studio.css'])await put"));
// Install the reviewed exact SDK release and create lockfile. Copy the official UMD bundle into public.
// The Vercel build serves the bundled SDK from this origin, not a runtime CDN.
for(const [p,s] of edits){if(/\.(?:m?js)$/.test(p)){const checked=spawnSync(process.execPath,['--input-type=module','--check'],{input:s,encoding:'utf8'});if(checked.status!==0)throw Error('Patched syntax invalid: '+p+'\n'+checked.stderr);}}
if(process.argv.includes('--check')){console.log('Verified patch anchors and JavaScript syntax for',edits.size,'files. No files changed.');process.exit(0);}
const npm=process.platform==='win32'?'npm.cmd':'npm';const result=spawnSync(npm,['install','--save-exact','@supabase/supabase-js@2.120.0'],{cwd:root,stdio:'inherit',shell:process.platform==='win32'});if(result.status!==0)throw Error('SDK install failed; app source edits were not applied.');
const vendor=path.join(root,'node_modules','@supabase','supabase-js','dist','umd','supabase.js');await access(vendor);await copyFile(vendor,path.join(root,'public','supabase-browser.js'));
for(const [p,s] of edits)await writeFile(path.join(root,p),s);
console.log('Parent authentication patch applied. Commit the SDK bundle, package-lock.json, and all modified source files after testing.');
