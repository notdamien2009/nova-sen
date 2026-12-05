import fs from 'node:fs';
function edit(file, pairs){
  let t=fs.readFileSync(file,'utf8'); const crlf=t.includes('\r\n');
  for(const [a,b] of pairs){ if(t.includes(b.marker||'@@none@@')) {console.log('already',file,b.marker);continue;} const n=t.split(a).length-1; if(n!==1){console.error('NOMATCH',file,n,a.slice(0,60));process.exit(1);} t=t.replace(a,()=>b.text); }
  fs.writeFileSync(file,t);
}
edit('server.mjs',[
 ["async function sendPreview(res){let html=await readFile(path.join(publicDir,'index.html'),'utf8');",{marker:"sendPreview(res,file='index.html')",text:"async function sendPreview(res,file='index.html'){let html=await readFile(path.join(publicDir,file),'utf8');"}],
 ["if(p==='/today-board')return send(res,req,publicDir,'today-board.html');",{marker:"spelling-centre.html",text:"if(p==='/spelling'){if(process.env.NOVA_LOCAL_PREVIEW==='1')return sendPreview(res,'spelling-centre.html');return send(res,req,publicDir,'spelling-centre.html');}if(p==='/today-board')return send(res,req,publicDir,'today-board.html');"}],
 ["'/today-board.js','/today-board-model.js',",{marker:"'/spelling-centre.js'",text:"'/today-board.js','/today-board-model.js','/spelling-centre.js','/spelling-centre.css','/spelling-core.js','/spelling-lists.js',"}],
]);
edit('scripts/build-vercel.mjs',[
 ["'today-board.js','today-board-model.js',",{marker:"'spelling-centre.html'",text:"'today-board.js','today-board-model.js','spelling-centre.html','spelling-centre.js','spelling-centre.css','spelling-core.js','spelling-lists.js',"}],
]);
edit('vercel.json',[
 ['    {\n      "source": "/today-board",\n      "destination": "/today-board.html"\n    },',{marker:'/spelling-centre.html',text:'    {\n      "source": "/today-board",\n      "destination": "/today-board.html"\n    },\n    {\n      "source": "/spelling",\n      "destination": "/spelling-centre.html"\n    },'}],
]);
