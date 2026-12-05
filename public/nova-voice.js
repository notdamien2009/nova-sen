(function(){
 if(window.NovaSpeechInstalled)return;
 const synth=window.speechSynthesis;
 if(!synth||!window.SpeechSynthesisUtterance)return;
 window.NovaSpeechInstalled=true;
 const speak=synth.speak.bind(synth),cancel=synth.cancel.bind(synth),pause=synth.pause.bind(synth),resume=synth.resume.bind(synth);
 let active=null;
 const fire=(u,name)=>u.dispatchEvent(new Event(name));
 function select(){
   const v=synth.getVoices().filter(x=>/^en[-_]gb$/i.test(x.lang)&&x.localService===true);
   return v.find(x=>/\bRyan\b/i.test(x.name))||v[0]||null;
 }
 function local(u){u.lang='en-GB';u.voice=select();if(u.voice)speak(u);else fire(u,'end');}
 synth.speak=function(u){
   const map=window.NovaRecordedPhrases;
   const entry=map&&Object.hasOwn(map,u.text)?map[u.text]:null;
   if(typeof entry!=='string'||!/^\/nova-recordings\/[a-z0-9-]+\.mp3$/.test(entry)||active){if(!active)local(u);else active.queue.push(u);return;}
   const a=new Audio(entry), item={a,u,queue:[]};active=item;
   a.volume=u.volume;a.playbackRate=u.rate;
   function finish(fallback){
    if(active!==item)return;active=null;
    if(fallback)local(u);else fire(u,'end');
    item.queue.forEach(next=>synth.speak(next));
   }
   a.onended=()=>finish(false);a.onerror=()=>finish(true);
   a.play().then(()=>{if(active===item)fire(u,'start');}).catch(()=>finish(true));
 };
 synth.cancel=function(){if(active){const item=active;active=null;item.a.pause();item.a.removeAttribute('src');item.a.load();}cancel();};
 synth.pause=function(){if(active)active.a.pause();pause();};
 synth.resume=function(){if(active)active.a.play().catch(()=>{});resume();};
})();
