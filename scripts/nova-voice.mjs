import {walk} from './content.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
const tags='<script src="/nova-recordings.js"></script><script src="/nova-voice.js"></script>';
export function injectVoice(source){
 if(source.includes('/nova-voice.js')||!/speechSynthesis|SpeechSynthesisUtterance/.test(source))return source;
 return /<head(?:\s[^>]*)?>/i.test(source)?source.replace(/<head(?:\s[^>]*)?>/i,m=>m+tags):source.replace(/<html(?:\s[^>]*)?>/i,m=>m+tags);
}
export async function installVoice(root){
 for(const name of await walk(root)){
 if(!/\.html$/i.test(name))continue;
 const file=path.join(root,name),before=await readFile(file,'utf8'),after=injectVoice(before);
 if(after!==before)await writeFile(file,after);
 }
}
