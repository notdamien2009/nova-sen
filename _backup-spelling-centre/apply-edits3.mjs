import fs from 'node:fs';
const f='public/app.js'; let t=fs.readFileSync(f,'utf8');
if(t.includes('spellingProgress()')){console.log('already');process.exit(0);}
const a="${section('Activity record',";
if(t.split(a).length!==2){console.error('nomatch',t.split(a).length);process.exit(1);}
t=t.replace(a,()=>"${spellingProgress()}"+a);
const nl=t.includes('\r\n')?'\r\n':'\n';
t=t.replace(/\s*$/,'')+nl+"/* Spelling Centre: small Spelling section in My Progress (data lives on the learner profile; see spelling-core.js). */"+nl+"var spellingMod=null;import('/spelling-core.js').then(m=>{spellingMod=m;if(current==='/progress'&&!opened&&!runningRoutine)render();}).catch(()=>{});"+nl+"function spellingProgress(){try{return spellingMod?spellingMod.progressHtml(profile()):'';}catch{return '';}}"+nl;
fs.writeFileSync(f,t);console.log('ok');
