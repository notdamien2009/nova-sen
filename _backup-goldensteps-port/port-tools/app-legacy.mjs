import fs from 'node:fs';import path from 'node:path';
const root=process.cwd(),bk=path.join(root,'_backup-goldensteps-port','browse-only');fs.mkdirSync(bk,{recursive:true});
const f=path.join(root,'public/app.js');let t=fs.readFileSync(f,'utf8');
if(!t.includes('async legacyAdd(')){console.log('skip (done)');process.exit(0);}
fs.copyFileSync(f,path.join(bk,'app.js'));
const re=/,\r?\n \/\* Used only when the page has no per-learner Studio API[^\n]*\*\/\r?\n async legacyAdd\([\s\S]*?return \{ok:true\};\}\};\}/;
if(!re.test(t)){console.error('ANCHOR FAIL');process.exit(1);}
t=t.replace(re,()=>'};}');fs.writeFileSync(f,t);console.log('ok');
