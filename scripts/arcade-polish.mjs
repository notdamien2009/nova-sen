// Shared arcade controls. Game code still owns sound, pause and play rules.
const sensoryPages = new Set(['ant-smasher','beat-pad','bubble-garden','colour-ripple','glow-trails']);
function configureArcadeDisplay(){
  const params = new URLSearchParams(location.search);
  document.documentElement.dataset.novaHostMotion = params.get('nova-motion')==='off'?'off':'inherit';
  document.documentElement.dataset.novaTargets = params.get('nova-targets')==='large'?'large':'standard';
}
const style = `
.nova-arcade-controls{position:sticky;top:0;z-index:20;box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 15px;width:min(100% - 24px,1100px);margin:8px auto 0;padding:7px 10px;border:1px solid #aaabd1;background:#f7f5ff;color:#272345;border-radius:14px;box-shadow:0 3px 12px #251e4820;font-family:system-ui,sans-serif}
.nova-arcade-controls .nova-arcade-tag{font-weight:800;font-size:.86rem;letter-spacing:.04em}
.nova-arcade-controls .nova-audio{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.nova-arcade-controls :is(button#mute,button#sound,button#pause,.nova-arcade-exit){box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;white-space:normal;text-align:center;text-decoration:none;padding:6px 12px;margin:0;color:#272345!important;background:#fff!important;border:2px solid #8580b1!important;font-weight:800;font-size:.94rem;border-radius:11px;box-shadow:none}
.nova-arcade-controls :is(button#mute,button#sound){min-width:106px}
.nova-arcade-controls #pause[disabled]{opacity:.66;cursor:default}
.nova-arcade-controls .nova-arcade-exit{border-style:double!important}
.nova-arcade-controls :is(button,a):focus-visible{outline:3px solid #6253a6;outline-offset:3px}
html[data-nova-targets="large"] :is(.nova-arcade-controls :is(button,a),header button,.tools button:not(.swatch),.row.settings button){min-height:54px!important;min-width:54px!important}
html[data-nova-targets="large"] .nova-arcade-controls :is(button#sound,button#mute){min-width:106px!important}
html[data-nova-host-motion="off"] *,html[data-nova-host-motion="off"] *::before,html[data-nova-host-motion="off"] *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
.nova-arcade-controls[data-sound="on"] :is(button#mute,button#sound){background:#e2f3e8!important;border-color:#418261!important}
.nova-arcade-controls [type="range"]{max-width:105px;min-width:70px;accent-color:#54479b}
.nova-arcade-controls label{display:flex;flex-wrap:wrap;align-items:center;gap:6px;background:none!important;color:inherit!important;border:0;padding:0;font-weight:650;font-size:.87rem}
:where(button,a,input,[tabindex]):focus-visible{outline:3px solid #6253a6;outline-offset:3px}
html[data-nova-theme="contrast"] .nova-arcade-controls{background:#000;color:#fff;border-color:#fff}
@media(max-width:480px){.nova-arcade-controls{gap:5px;width:calc(100% - 18px);padding:6px 8px}.nova-arcade-controls .nova-arcade-tag{font-size:.76rem}.nova-arcade-controls [type="range"]{max-width:75px}}
@media(prefers-reduced-motion:reduce){.nova-arcade-controls *{animation:none!important;transition:none!important}}
`;
function placeArcadeControls(standaloneBack){
  const control = document.getElementById('sound') || document.getElementById('mute');
  const pause = document.getElementById('pause');
  if (!control || !pause) return;
  const main = document.createElement('aside');
  main.className = 'nova-arcade-controls';
  main.setAttribute('aria-label', 'Game controls');
  const brand = document.createElement('span');
  brand.className = 'nova-arcade-tag';
  brand.textContent = 'NOVA ARCADE';
  brand.setAttribute('aria-hidden','true');
  const group = document.createElement('div');
  group.className = 'nova-audio';
  group.append(control,pause);
  const embedded = window.parent!==window;
  const exit = document.createElement(embedded?'button':'a');
  exit.className = 'nova-arcade-exit';
  exit.textContent = embedded?'Exit game':'Back to arcade';
  if(embedded){
    exit.type='button';
    exit.addEventListener('click',()=>{
      let origin='*';
      try{const ref=new URL(document.referrer);if(/^https?:$/.test(ref.protocol))origin=ref.origin;}catch{}
      // The host validates source against the current game iframe.
      window.parent.postMessage({type:'nova-arcade-exit'},origin);
    });
  }else exit.href=standaloneBack;
  // Keep old links intact if JS is unavailable; the sticky version replaces them after setup.
  for(const link of document.querySelectorAll('header a[href="index.html"],a.v3-nav[href="index.html"]')){
    link.style.setProperty('display','none','important');
    link.hidden=true;
  }
  const motion=document.getElementById('motion')||document.getElementById('reduce');
  if(motion&&document.documentElement.dataset.novaHostMotion==='off'){
    const indicateOverride=()=>{
      motion.disabled=true;
      if(motion.getAttribute('aria-pressed')!=='true')motion.setAttribute('aria-pressed','true');
      const label=motion.textContent.trim();
      const accessible=label+'. Reduced motion is active for this learner.';
      if(motion.getAttribute('aria-label')!==accessible)motion.setAttribute('aria-label',accessible);
    };
    indicateOverride();
    new MutationObserver(indicateOverride).observe(motion,{attributes:true,attributeFilter:['aria-pressed'],characterData:true,childList:true,subtree:true});
  }
  group.append(exit);
  const volume = document.getElementById('volume');
  if (volume) {
    const label = volume.closest('label');
    if (label) group.append(label);
    else {
      const labelled = Object.assign(document.createElement('label'),{textContent:'Volume'});
      labelled.append(volume);group.append(labelled);
    }
  }
  main.append(brand,group);
  document.body.prepend(main);
  const sync = () => {
    const state = !control.disabled && (/\bon\s*$/i.test(control.textContent.trim()) || (control.id==='sound' && control.getAttribute('aria-pressed')==='true'));
    main.dataset.sound = state?'on':'off';
    const visible=control.textContent.trim();
    control.setAttribute('aria-label', visible+(control.disabled?'. Game sound is unavailable':state?'. Turn sound off':'. Turn sound on'));
  };
  // A brief, soft confirmation is heard only after an explicit turn-on.
  // Stop immediately if the player switches sound back off.
  let previewContext, currentGain;
  control.addEventListener('click',()=>{
    sync();
    if(main.dataset.sound!=='on'){
      if(currentGain&&previewContext)currentGain.gain.setValueAtTime(0,previewContext.currentTime);
      return;
    }
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    try{
      previewContext ||= new Audio();
      const play = () => {
        if(main.dataset.sound!=='on')return;
        const ctx=previewContext, t=ctx.currentTime, tone=ctx.createOscillator(), gain=ctx.createGain();
        currentGain=gain;
        tone.type='sine';tone.frequency.value=440;
        const cap=volume ? Math.min(.045,.06*(Number(volume.value)||0)/100) : .035;
        gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(cap,t+.025);
        gain.gain.linearRampToValueAtTime(0,t+.145);
        tone.connect(gain);gain.connect(ctx.destination);tone.start(t);tone.stop(t+.15);
      };
      if(previewContext.state==='suspended')previewContext.resume().then(play,()=>{});else play();
    }catch{}
  });
  window.addEventListener('pagehide',()=>{if(previewContext?.state!=='closed')previewContext?.close().catch(()=>{});});
  sync();
  new MutationObserver(sync).observe(control,{attributes:true,attributeFilter:['aria-pressed','disabled'],characterData:true,childList:true,subtree:true});
}
function swipePaint(){
  // The SVG is rebuilt after an area is painted. Track the pointer at the
  // document, and never depend on the previous shape still being in the DOM.
  let stroke=null;
  document.addEventListener('pointerdown',e=>{
    if(e.button!==0 || !e.isPrimary || !e.target.closest?.('#paper')) return;
    stroke={id:e.pointerId,x:e.clientX,y:e.clientY,last:null,started:false};
  },true);
  document.addEventListener('pointermove',e=>{
    if(!stroke||e.pointerId!==stroke.id) return;
    const dx=e.clientX-stroke.x, dy=e.clientY-stroke.y;
    if(Math.hypot(dx,dy)<8) return;
    stroke.started=true;
    const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('#paper [data-region]');
    if(hit && hit.dataset.region!==stroke.last){
      stroke.last=hit.dataset.region;
      hit.dispatchEvent(new MouseEvent('click',{bubbles:true,view:window}));
    }
    stroke.x=e.clientX;stroke.y=e.clientY;
  },true);
  for(const event of ['pointerup','pointercancel']) document.addEventListener(event,e=>{
    if(stroke?.id===e.pointerId)stroke=null;
  },true);
  window.addEventListener('blur',()=>{stroke=null});
}
function change(source, before, after, id){
  if(source.split(before).length!==2) throw Error('Unexpected original arcade game: '+id);
  return source.replace(before,after);
}
export function addArcadePolish(source,id){
  if(!/<\/(?:body|html)>/i.test(source) || source.includes('data-nova-arcade-polish')) return source;
  let html=source, extra='';
  if(id==='colour-by-number') extra='<style>#paper{touch-action:none}</style><script>('+swipePaint.toString()+')();</script>';
  if(id==='rain-window'){
    html=change(html,'drag=false,lastPoint=null','drag=false,lastPoint=null,dragPointer=null',id);
    html=change(html,'if(paused)return;drag=true;canvas.setPointerCapture(e.pointerId);','if(paused||e.button!==0||dragPointer!==null)return;dragPointer=e.pointerId;drag=true;lastPoint=null;canvas.setPointerCapture(e.pointerId);',id);
    html=change(html,'if(drag&&!paused)add(e,false)','if(drag&&!paused&&dragPointer===e.pointerId)add(e,false)',id);
    html=change(html,'canvas.onpointerup=canvas.onpointercancel=()=>{drag=false;','canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=(e)=>{if(dragPointer!==e.pointerId)return;dragPointer=null;drag=false;lastPoint=null;',id);
  }
  if(id==='calm-down-corner'){
    html=change(html,'ctx,down=false','ctx,down=false,drawPointer=null',id);
    html=change(html,'canvas.onpointerdown=e=>{down=true;','canvas.onpointerdown=e=>{if(e.button!==0||paused||drawPointer!==null)return;drawPointer=e.pointerId;down=true;',id);
    html=change(html,'canvas.onpointermove=e=>{if(down){','canvas.onpointermove=e=>{if(down&&!paused&&drawPointer===e.pointerId){',id);
    html=change(html,'canvas.onpointerup=canvas.onpointercancel=()=>down=false','canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drawPointer===e.pointerId){drawPointer=null;down=false}}',id);
    html=change(html,'canvas=$('+ "'draw'" +');ctx=canvas.getContext','drawPointer=null;down=false;canvas=$('+ "'draw'" +');ctx=canvas.getContext',id);
  }
  if(id==='starry-night'){
    const starSwipe=`
let skyStroke=null, preventSkyClick=0;
const sky=document.getElementById('stage');
function skyTarget(e){
 const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('button[aria-label^="Star "]');
 return t&&sky.contains(t)?Number(t.getAttribute('aria-label').slice(5))-1:-1;
}
sky.style.touchAction='none';
sky.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||paused)return;
 const i=skyTarget(e);if(i<0)return;
 preventSkyClick=0;skyStroke={id:e.pointerId,last:i,moved:false};
});
document.addEventListener('pointermove',e=>{
 if(!skyStroke||skyStroke.id!==e.pointerId||paused)return;
 const i=skyTarget(e);if(i<0||i===skyStroke.last)return;
 const last=skyStroke.last;
 skyStroke.last=i;
 if(!skyStroke.moved){skyStroke.moved=true;try{sky.setPointerCapture(e.pointerId)}catch{}}
 if(!lines.some(([a,b])=>a===last&&b===i||a===i&&b===last)){
  lines.push([last,i]);selected=i;sound(440+lines.length%5*55,.16);msg('Stars joined.');render();
 }
},true);
function endSky(e){
 if(!skyStroke||skyStroke.id!==e.pointerId)return;
 if(skyStroke.moved){preventSkyClick=Date.now()+320;selected=-1;render();}
 skyStroke=null;
}
for(const event of ['pointerup','pointercancel'])document.addEventListener(event,endSky,true);
sky.addEventListener('lostpointercapture',endSky);
window.addEventListener('blur',()=>{if(skyStroke)endSky({pointerId:skyStroke.id})});
sky.addEventListener('click',e=>{
 if(e.detail>0&&Date.now()<preventSkyClick){preventSkyClick=0;e.stopImmediatePropagation();e.preventDefault();}
},true);
`;
    html=change(html,"else selected=-1;render()}))}function settingsChanged(){render()}","else selected=-1;render()}))}function settingsChanged(){render()}"+starSwipe,id);
  }
  if(id==='telling-the-time'){
    html=change(html,"digital=false,drag=''","digital=false,drag='',clockPointer=null",id);
    html=change(html, "let a=$('clock');a.onpointerdown=e=>{let [x,y]=pos(e,a);", "let a=$('clock');clockPointer=null;a.onpointerdown=e=>{if(e.button!==0||paused||clockPointer!==null)return;clockPointer=e.pointerId;let [x,y]=pos(e,a);",id);
    html=change(html,"a.onpointermove=e=>{if(drag)move(e)};a.onpointerup=a.onpointercancel=()=>drag='';","a.onpointermove=e=>{if(drag&&!paused&&clockPointer===e.pointerId)move(e)};a.onpointerup=a.onpointercancel=a.onlostpointercapture=e=>{if(clockPointer===e.pointerId){drag='';clockPointer=null}};",id);
  }
  const isSensory = sensoryPages.has(id);
  if(!isSensory){
    // Apply the host preference at rendering time without changing any locally
    // saved game preferences for other learners or standalone visits.
    const systemMotion = "matchMedia('(prefers-reduced-motion: reduce)').matches";
    const hostMotion = "document.documentElement.dataset.novaHostMotion==='off'";
    html=html.replace(/<script(?:\s[^>]*)?>[\s\S]*?<\/script>/gi,block=>{
      block=block.replaceAll(systemMotion,(hit,offset)=>{
        const nearby=block.slice(Math.max(0,offset-8),offset);
        return /(?:reduce|motion):$/.test(nearby)?hit:"("+hostMotion+"||"+hit+")";
      });
      return block.replaceAll("toggle('still',prefs.reduce)", "toggle('still',prefs.reduce||"+hostMotion+")")
        .replaceAll("prefs.reduce||prefs.calm", "prefs.reduce||"+hostMotion+"||prefs.calm");
    });
  }
  const setup='<script>('+configureArcadeDisplay.toString()+')();</script>';
  if(/<\/head>/i.test(html)) html=html.replace(/<\/head>/i,tag=>setup+tag);
  else html=html.replace(/<script(?:\s|>)/i,tag=>setup+tag);
  return html.replace(/<\/(?:body|html)>/i,(tag)=>'<style data-nova-arcade-polish>'+style+'</style><script>('+placeArcadeControls.toString()+')('+JSON.stringify(isSensory?'../index.html':'./index.html')+');</script>'+extra+tag);
}

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export function arcadeIndex(games){
  const categories=[...new Set(games.map(g=>g.category))];
  return `<!doctype html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>NOVA SEN Arcade</title><style>
  *{box-sizing:border-box}body{margin:0;font:1rem/1.55 system-ui,sans-serif;background:#f7f4ff;color:#231b42}main{max-width:1050px;margin:auto;padding:22px 16px 50px}
  header{background:#332361;color:#fff;border-radius:24px;padding:24px;border-bottom:5px solid #bdacea}h1{font-size:clamp(1.8rem,6vw,3.4rem);line-height:1.04;margin:.1em 0 .35em}p{margin:.4em 0}a{color:#472b85}nav{margin:16px 0;display:flex;gap:8px;flex-wrap:wrap}nav a{background:#ede5ff;border-radius:9px;padding:9px 13px}
  section{padding:14px 0}ul{margin:0;padding:0;display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(205px,1fr));list-style:none}li a{display:block;background:white;border:1px solid #d8c9f4;border-radius:11px;padding:11px 13px;min-height:46px;font-weight:720}li a:focus-visible,nav a:focus-visible{outline:3px solid #504093;outline-offset:3px}
  </style><main><header><p>NOVA GOLDEN STEPS · PLAY AT YOUR PACE</p><h1>SEN Arcade</h1><p>${games.length} games in one place. Choose an activity and use its on-screen sound control. You can stop whenever you like.</p></header><nav aria-label="Game groups">${categories.map((c,i)=>`<a href="#group-${i}">${esc(c)}</a>`).join('')}</nav>
  ${categories.map((c,i)=>`<section id="group-${i}"><h2>${esc(c)}</h2><ul>${games.filter(g=>g.category===c).map(g=>`<li><a href="./${esc(g.url.slice('/games/'.length))}">${esc(g.title)}</a></li>`).join('')}</ul></section>`).join('')}</main></html>`;
}
