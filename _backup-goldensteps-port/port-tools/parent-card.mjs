// Parent Hub: ONE merged "Golden Steps Routine" card; remove SEN Connect card + family planner UI.
import fs from 'node:fs';import path from 'node:path';
const root=process.cwd(),bk=path.join(root,'_backup-goldensteps-port','parent-card');fs.mkdirSync(bk,{recursive:true});
function edit(file,pairs){const f=path.join(root,file);let t=fs.readFileSync(f,'utf8');const crlf=t.includes('\r\n');fs.copyFileSync(f,path.join(bk,file.replace(/[\\/]/g,'_')));
 for(const [name,from,to,done] of pairs){if(t.includes(done)){console.log('skip (done)',name);continue;}const n=t.split(from).length-1;if(n!==1){console.error('ANCHOR FAIL',name,n);process.exit(1);}t=t.replace(from,()=>to);console.log('ok',name);}
 fs.writeFileSync(f,t);}
const card="`<section class=\"panel gold-panel gs-routine-card\" id=\"golden-steps-routine\"><img class=\"gs-routine-logo\" src=\"/art/golden-steps-128.png\" width=\"64\" height=\"64\" alt=\"\"><div class=\"gs-routine-main\"><span class=\"eyebrow\">GOLDEN STEPS</span><h2>Golden Steps Routine</h2><p>Plan your child’s week: timetable, routines and lessons in one place.</p><p class=\"small-muted\">Planning for ${esc(p.name)}</p><div class=\"button-row\"><a class=\"button primary\" href=\"/studio\">Plan the week</a><a href=\"/today-board\" class=\"button secondary\">Classroom Today Board</a>${link('/calendar','Calendar & diary','button secondary')}</div></div></section>";
const A="`<section class=\"sen-connect-promo\"><h2>SEN Connect</h2><p>Build the week. Choose a lesson and a level, or a break, snack, or time outside.</p>${link('/connect','Edit the week','button primary','week')}</section><div class=\"parent-grid\">";
const A2=card+"<div class=\"parent-grid\">";
const B="<section class=\"panel gold-panel\"><h2>Golden Steps</h2><p>Create visual routines and record everyday independence.</p>${link('/golden-steps','Open Routine Studio','button gold')}<a href=\"/today-board\" class=\"button secondary\">Classroom Today Board</a>${link('/calendar','Calendar & diary','button secondary')}</section></div>${routinePlanner()}${parentLibrary()}";
const B2="</div>${parentLibrary()}";
// the original keeps the opening backtick before <section; A starts with it. Card replaces it.
edit('public/app.js',[
 ['merged-card',A,A2,'id="golden-steps-routine"'],
 ['drop-old-gold-panel-and-planner',B,B2,'</div>${parentLibrary()}${section(\'Personalised'],
 ['planner-button-target',"case 'go-routine-planner':navigate('/parent');$('#routine-planner')?.scrollIntoView({block:'start'});break;","case 'go-routine-planner':location.assign('/studio');break;","case 'go-routine-planner':location.assign('/studio')"],
 ['connect-eyebrow',"hero('SEN CONNECT'","hero('GOLDEN STEPS ROUTINE'","hero('GOLDEN STEPS ROUTINE'"],
]);
edit('public/sen-week.js',[['editor-eyebrow','<span class="eyebrow">SEN CONNECT</span>','<span class="eyebrow">GOLDEN STEPS ROUTINE</span>','<span class="eyebrow">GOLDEN STEPS ROUTINE</span>']]);
const cssf=path.join(root,'public/gs-library.css');let c=fs.readFileSync(cssf,'utf8');
if(!c.includes('.gs-routine-card')){fs.copyFileSync(cssf,path.join(bk,'gs-library.css'));
c+=`\n/* Parent Hub: single merged Golden Steps Routine card (layout only; uses existing colours) */\n.gs-routine-card{display:flex;gap:18px;align-items:center;margin:0 0 22px;padding:22px 24px}\n.gs-routine-card .gs-routine-logo{width:64px;height:64px;flex:0 0 auto;border-radius:16px;object-fit:contain}\n.gs-routine-card .gs-routine-main{flex:1 1 auto;min-width:0}\n.gs-routine-card h2{margin:2px 0 6px}\n.gs-routine-card .button-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}\n.parent-grid:has(>.panel:only-child){grid-template-columns:1fr}\n@media (max-width:640px){.gs-routine-card{flex-direction:column;align-items:flex-start}}\n`;
fs.writeFileSync(cssf,c);console.log('ok css');}else console.log('skip css');
