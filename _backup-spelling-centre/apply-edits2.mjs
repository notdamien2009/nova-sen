import fs from 'node:fs';
const f='tests/vercel-build.test.mjs'; let t=fs.readFileSync(f,'utf8');
const a="'today-board.js','today-board-model.js','account.html'";
if(!t.includes("'spelling-centre.html'")){ if(t.split(a).length!==2){console.error('nomatch a');process.exit(1);} t=t.replace(a,()=>"'today-board.js','today-board-model.js','spelling-centre.html','spelling-centre.js','spelling-centre.css','spelling-core.js','spelling-lists.js','account.html'"); }
const b="assert.equal(await readFile(path.join(d,'today-board.html'),'utf8'),'today-board.html');";
if(!t.includes("path.join(d,'spelling-centre.html')")){ if(t.split(b).length!==2){console.error('nomatch b');process.exit(1);} t=t.replace(b,()=>b+"for(const n of ['spelling-centre.html','spelling-centre.js','spelling-centre.css','spelling-core.js','spelling-lists.js'])assert.equal(await readFile(path.join(d,n),'utf8'),n);");}
const c="assert.ok(v.rewrites.some(x=>x.source==='/today-board'&&x.destination==='/today-board.html'));";
if(!t.includes("x.source==='/spelling'")){ if(t.split(c).length!==2){console.error('nomatch c');process.exit(1);} t=t.replace(c,()=>c+"assert.ok(v.rewrites.some(x=>x.source==='/spelling'&&x.destination==='/spelling-centre.html'));");}
fs.writeFileSync(f,t); console.log('test edited');
