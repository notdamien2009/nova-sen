import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs';import {injectVoice} from '../scripts/nova-voice.mjs';
const source=fs.readFileSync(new URL('../public/nova-voice.js',import.meta.url),'utf8');
let voices=[],spoken=[],played=[];
class Audio{constructor(p){played.push(p)}play(){return Promise.resolve()}pause(){}load(){}removeAttribute(){}}
const synth={speak:u=>spoken.push(u),pause(){},resume(){},cancel(){},getVoices:()=>voices};
const w={speechSynthesis:synth,SpeechSynthesisUtterance:EventTarget};
vm.runInNewContext(source,{window:w,Audio,Event,Object});
voices=[{name:'US Ryan',lang:'en-US',localService:true},{name:'Other',lang:'en-GB',localService:true},{name:'Microsoft Ryan',lang:'en-GB',localService:true}];
const utter=(text)=>Object.assign(new EventTarget(),{text,volume:1,rate:1});
synth.speak(utter('Private child-entered example'));
assert.equal(spoken.at(-1).voice.name,'Microsoft Ryan');assert.equal(played.length,0);
voices=[{name:'Remote Ryan',lang:'en-GB',localService:false}];
let ended=false;const u=utter('Fallback');u.addEventListener('end',()=>ended=true);synth.speak(u);
assert(ended);assert.equal(spoken.length,1);
w.NovaRecordedPhrases={Hello:'/nova-recordings/hello.mp3'};synth.speak(utter('Hello'));assert.equal(played[0],'/nova-recordings/hello.mp3');synth.cancel();
const html='<html><head></head><script>speechSynthesis.speak()</script>';
assert.match(injectVoice(html),/<head><script src="\/nova-recordings.js"/);
assert.equal(injectVoice(injectVoice(html)),injectVoice(html));
console.log('Bridge: recording, local Ryan, no remote TTS, silent fallback, HTML injection passed');
