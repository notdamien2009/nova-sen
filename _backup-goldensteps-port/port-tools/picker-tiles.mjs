import fs from 'node:fs';import path from 'node:path';
const root=process.cwd(),bk=path.join(root,'_backup-goldensteps-port','picker-tiles');fs.mkdirSync(bk,{recursive:true});
const f=path.join(root,'public/learning-picker.js');let t=fs.readFileSync(f,'utf8');
if(t.includes('gl-extra-tile')){console.log('skip (done)');process.exit(0);}
fs.copyFileSync(f,path.join(bk,'learning-picker.js'));
const nl=t.includes('\r\n')?'\r\n':'\n';
const from="  }).join('');"+nl+"  return `<section class=\"lp-start\">";
if(t.split(from).length!==2){console.error('ANCHOR FAIL');process.exit(1);}
const to="  }).join('');"+nl+
"  // Spelling opens the Spelling Centre (/spelling). Times Tables opens the existing Times Tables tab. Neither changes the remembered subject."+nl+
"  const extra = `<a class=\"subject-tile gl-extra-tile ${TONES[SUBJECTS.length % TONES.length]}\" href=\"/spelling\"><img class=\"subject-art\" src=\"/art/spelling.png\" width=\"320\" height=\"200\" alt=\"\" loading=\"lazy\"><span class=\"eyebrow\">PRACTISE &amp; TEST</span><h2>Spelling</h2><p>Practise your words, then try a spelling test.</p><span class=\"subject-link\">Choose ›</span></a>"+
"<button type=\"button\" class=\"subject-tile gl-extra-tile ${TONES[(SUBJECTS.length + 1) % TONES.length]}\" data-action=\"learning-kind\" data-value=\"Times Tables\"><img class=\"subject-art\" src=\"/art/times-tables.png\" width=\"320\" height=\"200\" alt=\"\" loading=\"lazy\"><span class=\"eyebrow\">PRACTICE PACKS</span><h2>Times Tables</h2><p>Practise your times tables, one pack at a time.</p><span class=\"subject-link\">Choose ›</span></button>`;"+nl+
"  return `<section class=\"lp-start\">";
t=t.replace(from,()=>to);
const a="<div class=\"subject-grid lp-tiles\">${cards}</div>";
if(t.split(a).length!==2){console.error('ANCHOR2 FAIL');process.exit(1);}
t=t.replace(a,()=>"<div class=\"subject-grid lp-tiles\">${cards}${extra}</div>");
fs.writeFileSync(f,t);console.log('ok');
