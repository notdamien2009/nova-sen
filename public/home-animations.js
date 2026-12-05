(()=>{'use strict';
const root=document.documentElement;
const reduceMq=window.matchMedia('(prefers-reduced-motion: reduce)');
const canEnter=()=>!reduceMq.matches;

function setEnter(){
  if(canEnter()) root.classList.add('home-enter');
  else root.classList.remove('home-enter','home-reveal-ready');
}
setEnter();

function revealAll(nodes){nodes.forEach(el=>el.classList.add('is-in'));}

function setupReveal(){
  const nodes=Array.from(document.querySelectorAll('.home-reveal'));
  if(!nodes.length) return;
  if(!canEnter()||typeof IntersectionObserver!=='function'){
    revealAll(nodes);
    root.classList.remove('home-reveal-ready');
    return;
  }
  root.classList.add('home-reveal-ready');
  const io=new IntersectionObserver((entries)=>{
    for(const entry of entries){
      if(entry.isIntersecting){
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    }
  },{threshold:0.12,rootMargin:'0px 0px -6% 0px'});
  nodes.forEach(el=>io.observe(el));
  window.setTimeout(()=>revealAll(nodes),4000);
}

if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',setupReveal,{once:true});
}else{
  setupReveal();
}

const onReduceChange=()=>{
  setEnter();
  const nodes=document.querySelectorAll('.home-reveal');
  if(!canEnter()){
    revealAll(nodes);
    root.classList.remove('home-reveal-ready');
  }
};
if(reduceMq.addEventListener) reduceMq.addEventListener('change',onReduceChange);
else if(reduceMq.addListener) reduceMq.addListener(onReduceChange);
})();