// Apply after addSensoryAccess. Original source archives remain unchanged.
const help={
  "ant-smasher":"Tap an ant or hold and swipe across it. Enter or Space works in the play area. Gentle motion keeps ants still.",
  "bubble-garden":"Tap a bubble or hold and swipe across bubbles. Enter or Space works in the play area. Gentle motion keeps bubbles still.",
  "colour-ripple":"Tap the water or hold and drag to leave ripples. Enter or Space also makes a ripple.",
  "beat-pad":"Tap an instrument or hold and swipe across the pads. Use Tab and Enter to play with the keyboard.",
  "glow-trails":"Tap to make a mark or hold and drag to draw. The arrow keys and Enter also work in the play area.",
};
function replaceOnce(html, token, value, id){
  if(html.split(token).length!==2)throw new Error('Sensory gesture source changed: '+id+' — '+token);
  return html.replace(token,()=>value);
}
function heldSurface(c, action, spaced){
  const streams=new Map();
  const forget=e=>streams.delete(e.pointerId);
  const reset=()=>streams.clear();
  function point(e){
    const r=c.getBoundingClientRect();
    return [e.clientX-r.left-c.clientLeft,e.clientY-r.top-c.clientTop];
  }
  function apply(x,y){
    if(x>=0&&y>=0&&x<c.clientWidth&&y<c.clientHeight)action(x,y);
  }
  c.addEventListener('pointerdown',e=>{
    if(paused||e.button!==0)return;
    c.setPointerCapture(e.pointerId);
    const [x,y]=point(e);
    streams.set(e.pointerId,{x,y,time:e.timeStamp});
    apply(x,y);
  });
  c.addEventListener('pointermove',e=>{
    const prior=streams.get(e.pointerId);
    if(!prior)return;
    if(paused||(e.pointerType==='mouse'&&(e.buttons&1)===0)){forget(e);return;}
    const [x,y]=point(e), dx=x-prior.x, dy=y-prior.y;
    const distance=Math.hypot(dx,dy);
    if(spaced){
      // Limit splash density and overlapping notes while moving.
      if(distance<32||e.timeStamp-prior.time<78)return;
      apply(x,y);
    }else{
      if(distance<4)return;
      const steps=Math.min(80,Math.ceil(distance/7));
      for(let i=1;i<=steps;i++)apply(prior.x+dx*i/steps,prior.y+dy*i/steps);
    }
    streams.set(e.pointerId,{x,y,time:e.timeStamp});
  });
  for(const n of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(n,forget);
  window.addEventListener('blur',reset);
  document.getElementById('pause')?.addEventListener('click',reset);
  document.getElementById('reset')?.addEventListener('click',reset);
}
function sweepingPads(padWrap,hitPad){
  const pads=Array.from(padWrap.querySelectorAll('.pad'));
  const streams=new Map();
  function play(pad){
    const idx=pads.indexOf(pad);
    if(idx>=0)hitPad(idx,pad);
  }
  function visit(e){
    if(!streams.has(e.pointerId))return;
    if(paused||(e.pointerType==='mouse'&&(e.buttons&1)===0)){streams.delete(e.pointerId);return;}
    const prev=streams.get(e.pointerId), dx=e.clientX-prev.x, dy=e.clientY-prev.y;
    const steps=Math.max(1,Math.min(50,Math.ceil(Math.hypot(dx,dy)/14)));
    let last=prev.pad;
    for(let i=1;i<=steps;i++){
      const pad=document.elementFromPoint(prev.x+dx*i/steps,prev.y+dy*i/steps)?.closest('.pad')??null;
      if(pad!==last){play(pad);last=pad;}
    }
    streams.set(e.pointerId,{x:e.clientX,y:e.clientY,pad:last});
  }
  padWrap.addEventListener('pointerdown',e=>{
    const pad=e.target.closest('.pad');
    if(paused||e.button!==0||!pads.includes(pad))return;
    padWrap.setPointerCapture(e.pointerId);
    streams.set(e.pointerId,{x:e.clientX,y:e.clientY,pad});
    play(pad);
  });
  padWrap.addEventListener('pointermove',visit);
  for(const name of ['pointerup','pointercancel','lostpointercapture'])padWrap.addEventListener(name,e=>streams.delete(e.pointerId));
  const clear=()=>streams.clear();
  window.addEventListener('blur',clear);
  document.getElementById('pause')?.addEventListener('click',clear);
  document.getElementById('reset')?.addEventListener('click',clear);
  // Native non-pointer activation (keyboard, switch control, screen reader).
  pads.forEach(pad=>pad.addEventListener('click',e=>{if(e.detail===0)play(pad);}));
}
export function enhanceSensoryGestures(html,id){
  if(!Object.hasOwn(help,id))return html;
  const name='data-nova-gesture';
  if(html.includes(name))return html;
  html=replaceOnce(html,'</head>', '<style '+name+'="1">#canvas,#pads .pad{touch-action:none!important;-webkit-user-select:none;user-select:none}</style></head>',id);
  html=html.replace(/(<p class="hint" id="nova-game-keys">)[\s\S]*?(<\/p>)/,(_,a,b)=>a+help[id]+b);
  if(id==='ant-smasher'||id==='bubble-garden'||id==='colour-ripple'){
    const func={'ant-smasher':'hit','bubble-garden':'tryPop','colour-ripple':'splash'}[id];
    const old=id==='colour-ripple'?'c.onpointerdown=e=>!paused&&splash(...pos(e));':'c.onpointerdown=e=>'+func+'(...pos(e));';
    return replaceOnce(html,old,'('+heldSurface.toString()+')(c,'+func+','+String(id==='colour-ripple')+');',id);
  }
  if(id==='beat-pad'){
    const old="padWrap.querySelectorAll('.pad').forEach((el,i)=>{el.addEventListener('pointerdown',()=>hitPad(i,el));el.addEventListener('click',e=>{if(e.detail===0)hitPad(i,el)});});";
    return replaceOnce(html,old,'('+sweepingPads.toString()+')(padWrap,hitPad);',id);
  }
  return replaceOnce(html,
    "c.onpointerup=c.onpointercancel=e=>active.delete(e.pointerId);",
    "c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>active.delete(e.pointerId);window.addEventListener('blur',()=>active.clear());document.getElementById('pause')?.addEventListener('click',()=>active.clear());",
    id);
}
