import fs from 'node:fs';import path from 'node:path';
const root=process.cwd(),bk=path.join(root,'_backup-goldensteps-port','browse-only');fs.mkdirSync(bk,{recursive:true});
for(const [src,dst] of [['_backup-goldensteps-port/stage-in/skills-library.js','public/skills-library.js'],['_backup-goldensteps-port/stage-in/gs-library.css','public/gs-library.css'],['_backup-goldensteps-port/stage-in/gs-library.test.mjs','tests/gs-library.test.mjs']]){
 fs.copyFileSync(path.join(root,dst),path.join(bk,dst.replace(/[\\/]/g,'_')));fs.copyFileSync(path.join(root,src),path.join(root,dst));console.log('installed',dst);}
