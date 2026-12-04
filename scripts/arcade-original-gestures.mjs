// Gesture extensions for the original 30-game arcade pack. Source archive stays unchanged.
const marker = '/* nova-original-gestures-v1 */';
const games = new Set(['maze-paths','sand-garden','colour-drip','stacking-blocks','shape-sorter','jigsaw-calm','bubble-pop-garden','fish-tank']);
function replaceOnce(html, from, to, id) {
  if (html.split(from).length !== 2) throw new Error(`Unexpected gesture source for ${id}: ${from.slice(0,75)}`);
  return html.replace(from, () => to);
}

const touchPiece = String.raw`function bindNovaTouchPiece(button,onTarget,targets){
  let pointer=null,startX=0,startY=0,moved=false,preview=null,suppressUntil=0;
  button.style.touchAction='none';
  const clear=()=>{pointer=null;moved=false;preview?.remove();preview=null;};
  button.addEventListener('dragstart',e=>{if(pointer!==null){e.preventDefault();e.stopImmediatePropagation();}},true);
  button.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary||pointer!==null||paused||button.disabled)return;suppressUntil=0;pointer=e.pointerId;startX=e.clientX;startY=e.clientY;button.setPointerCapture(pointer);});
  button.addEventListener('pointermove',e=>{
    if(pointer!==e.pointerId)return;
    if(paused){clear();return;}
    if(!moved&&Math.hypot(e.clientX-startX,e.clientY-startY)<9)return;
    if(!moved){
      moved=true;preview=document.createElement('span');preview.setAttribute('aria-hidden','true');
      preview.style.cssText='position:fixed;left:0;top:0;z-index:1000;display:block;width:58px;height:58px;padding:4px;border:2px solid #416b67;background:#f7fcf5;border-radius:12px;box-shadow:0 4px 12px #26383835;opacity:.85;pointer-events:none';
      // Text avoids duplicating SVG ids and makes the dragged shape readable as it moves.
      preview.textContent=button.getAttribute('aria-label')||button.textContent.trim();
      preview.style.display='grid';preview.style.placeItems='center';preview.style.textAlign='center';preview.style.fontSize='.8rem';preview.style.fontWeight='700';document.body.append(preview);
    }
    preview.style.transform='translate('+Math.round(e.clientX-29)+'px,'+Math.round(e.clientY-29)+'px)';
  });
  button.addEventListener('pointerup',e=>{
    if(pointer!==e.pointerId)return;
    const wasDrag=moved;
    const hit=wasDrag?document.elementFromPoint(e.clientX,e.clientY)?.closest(targets):null;
    if(wasDrag)suppressUntil=performance.now()+450;
    clear();
    if(hit&&!hit.disabled&&!paused)onTarget(hit);
  });
  for(const name of ['pointercancel','lostpointercapture'])button.addEventListener(name,e=>{if(pointer===e.pointerId)clear();});
  button.addEventListener('click',e=>{if(e.detail>0&&performance.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation();}},true);
}
`;

export function enhanceOriginalGestures(html,id){
  if(!games.has(id)||html.includes(marker))return html;
  const patch=(a,b)=>{html=replaceOnce(html,a,b,id)};
  if(id==='stacking-blocks'){
    patch('else if(!tumble&&drifting','else if(!tumble&&stackPointer===null&&drifting');
    patch("$('stage').onpointerdown=e=>{let r=$('stage').getBoundingClientRect();move((e.clientX-r.left)/r.width*720-x)};",String.raw`
let stackPointer=null;const stackStage=$('stage');stackStage.style.touchAction='none';
function positionBlock(e){const r=stackStage.getBoundingClientRect();if(r.width>0)move((e.clientX-r.left)/r.width*720-x);}
stackStage.onpointerdown=e=>{if(screen!=='play'||paused||landing||tumble||!e.isPrimary||e.button!==0||stackPointer!==null)return;stackPointer=e.pointerId;stackStage.setPointerCapture(e.pointerId);positionBlock(e);};
stackStage.onpointermove=e=>{if(e.pointerId===stackPointer&&!paused)positionBlock(e);};
stackStage.onpointerup=e=>{if(e.pointerId!==stackPointer)return;positionBlock(e);stackPointer=null;};
stackStage.onpointercancel=stackStage.onlostpointercapture=e=>{if(e.pointerId===stackPointer)stackPointer=null;};
`);
  }else if(id==='shape-sorter'||id==='jigsaw-calm'){
    patch('function place(j){',touchPiece+'function place(j){');
    if(id==='shape-sorter'){
      patch("$('pieces').append(b)});for(let b", "bindNovaTouchPiece(b,hit=>{picked=j;place(+hit.dataset.hole)},'#holes [data-hole]');$('pieces').append(b)});for(let b");
      patch("b.className='place';b.dataset.hole=j;", "b.className='place';b.dataset.hole=j;b.disabled=placed.includes(j);");
      patch("()=>{picked=j;draw();msg('Find the '+list[j]+' hole.',true)});b.disabled=placed.includes(j);", "e=>{picked=j;draw();if(e.detail===0)$('holes').querySelector('button:not(:disabled)')?.focus();msg('Find the '+list[j]+' hole.',true)});b.disabled=placed.includes(j);");
    }else{
      patch("b.className='jig-slot';b.setAttribute", "b.className='jig-slot';b.dataset.novaSlot=j;b.setAttribute");
      patch("$('tray').append(b)});[...$('puzzle').children]", "bindNovaTouchPiece(b,hit=>{picked=j;place(+hit.dataset.novaSlot)},'#puzzle [data-nova-slot]');$('tray').append(b)});[...$('puzzle').children]");
      patch("b.onclick=()=>{picked=j;draw()};b.draggable", "b.onclick=e=>{picked=j;draw();if(e.detail===0)$('puzzle').querySelector('button:not(:disabled)')?.focus()};b.draggable");
    }
  }else if(id==='maze-paths'){
    patch('function move(dx,dy){','function move(dx,dy,withSound=true){');
    patch('x+=dx;y+=dy;update();tone(392);','x+=dx;y+=dy;update();if(withSound)tone(392);');
    patch('#board{width:100%;min-width:400px;touch-action:none}', '#board{display:block;width:100%;max-width:100%;height:auto;min-width:0;touch-action:none}');
    patch("$('board').style.minWidth=(M[k].length*64)+'px';", "$('board').style.minWidth='0';");
    patch("let b=$('board'),drag=false;function step(e){let r=b.getBoundingClientRect(),u=Math.floor((e.clientX-r.left)/r.width*M[i].length),v=Math.floor((e.clientY-r.top)/r.height*M[i].length);move(u-x,v-y)}b.onpointerdown=e=>{drag=true;b.setPointerCapture(e.pointerId);step(e)};b.onpointermove=e=>{if(drag)step(e)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>drag=false;",String.raw`
let b=$('board'),pointer=null,previous=null,sounded=false;
function gridPoint(e){const r=b.getBoundingClientRect(),n=M[i].length;return[(e.clientX-r.left)/r.width*n,(e.clientY-r.top)/r.height*n];}
function tryCell(u,v){const dx=Math.floor(u)-x,dy=Math.floor(v)-y,oldX=x,oldY=y;if(Math.abs(dx)+Math.abs(dy)===1&&valid(x+dx,y+dy))move(dx,dy,!sounded);if(x!==oldX||y!==oldY)sounded=true;}
function follow(e){
  const p=gridPoint(e);if(!p.every(Number.isFinite))return;
  if(previous){const steps=Math.min(256,Math.max(1,Math.ceil(Math.hypot(p[0]-previous[0],p[1]-previous[1])*6)));
    for(let j=1;j<=steps&&screen==='play';j++)tryCell(previous[0]+(p[0]-previous[0])*j/steps,previous[1]+(p[1]-previous[1])*j/steps);
  }else tryCell(p[0],p[1]);
  previous=p;
}
b.onpointerdown=e=>{if(paused||!e.isPrimary||e.button!==0||pointer!==null)return;pointer=e.pointerId;b.setPointerCapture(pointer);previous=null;sounded=false;follow(e);};
b.onpointermove=e=>{if(pointer===e.pointerId&&!paused)follow(e);};
b.onpointerup=e=>{if(pointer===e.pointerId){if(!paused)follow(e);pointer=null;previous=null;}};
b.onpointercancel=b.onlostpointercapture=e=>{if(pointer===e.pointerId){pointer=null;previous=null;}};
`);
  }else if(id==='sand-garden'||id==='colour-drip'){
    patch("paper=0,drag=false,lastPoint=null", "paper=0,drawPointer=null,lastPoint=null");
    patch(".map((n,i)=>n*(i?560:1000))", ".map((n,i)=>Math.max(0,Math.min(1,n))*(i?560:1000))");
    patch("canvas.onpointerdown=e=>{if(paused)return;drag=true;canvas.setPointerCapture(e.pointerId);add(e,true);sound(330,.18)};canvas.onpointermove=e=>{if(drag&&!paused)add(e,false)};canvas.onpointerup=canvas.onpointercancel=()=>{drag=false;if(marks.length>800)marks=marks.slice(-800);pref.marks=marks;save()};",String.raw`
drawPointer=null;
canvas.onpointerdown=e=>{if(paused||!e.isPrimary||e.button!==0||drawPointer!==null)return;drawPointer=e.pointerId;canvas.setPointerCapture(drawPointer);lastPoint=null;add(e,true);sound(330,.18);};
canvas.onpointermove=e=>{if(e.pointerId===drawPointer&&!paused)add(e,false);};
const finishDraw=e=>{if(e.pointerId!==drawPointer)return;drawPointer=null;lastPoint=null;if(marks.length>800)marks=marks.slice(-800);pref.marks=marks;save();};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=finishDraw;
`);
  }else if(id==='bubble-pop-garden'){
    patch('sound(notes[c],.35,\'triangle\');', 'if(!silentBubbleSwipe)sound(notes[c],.35,\'triangle\');');
    patch('function spawn(){',String.raw`
const bubbleStage=$('stage');bubbleStage.style.touchAction='none';
let swipePointer=null,swipeStart=null,swipeLast=null,swiping=false,suppressBubbleClick=0,silentBubbleSwipe=false;
const swipeSeen=new Set();
bubbleStage.addEventListener('pointerdown',e=>{if(!playing||paused||!e.isPrimary||e.button!==0||swipePointer!==null)return;suppressBubbleClick=0;swipePointer=e.pointerId;swipeStart=swipeLast=[e.clientX,e.clientY];swipeSeen.clear();swiping=false;});
bubbleStage.addEventListener('pointermove',e=>{
 if(e.pointerId!==swipePointer||paused||!playing)return;
 const next=[e.clientX,e.clientY];if(!swiping&&Math.hypot(next[0]-swipeStart[0],next[1]-swipeStart[1])<10)return;
 if(!swiping){swiping=true;bubbleStage.setPointerCapture(e.pointerId);}
 const n=Math.min(80,Math.max(1,Math.ceil(Math.hypot(next[0]-swipeLast[0],next[1]-swipeLast[1])/8)));
 for(let i=0;i<=n;i++){
  const hit=document.elementFromPoint(swipeLast[0]+(next[0]-swipeLast[0])*i/n,swipeLast[1]+(next[1]-swipeLast[1])*i/n)?.closest('button.target');
  if(hit&&bubbleStage.contains(hit)&&!swipeSeen.has(hit)){silentBubbleSwipe=swipeSeen.size>0;swipeSeen.add(hit);try{hit.click();}finally{silentBubbleSwipe=false;}}
 }
 swipeLast=next;
});
const stopBubbleSwipe=e=>{if(e.pointerId!==swipePointer||(e.type==='lostpointercapture'&&swiping&&e.target!==bubbleStage))return;if(swiping)suppressBubbleClick=performance.now()+180;swipePointer=null;swiping=false;swipeLast=null;swipeSeen.clear();};
for(const event of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(event,stopBubbleSwipe);
bubbleStage.addEventListener('click',e=>{if(e.detail>0&&performance.now()<suppressBubbleClick){e.preventDefault();e.stopImmediatePropagation();}},true);
function spawn(){`);
  }else if(id==='fish-tank'){
    patch("+btn('night','Day / night'));on('feed'", "+btn('night','Day / night')+btn('waterCentre','Use centre of tank'));on('waterCentre',()=>useWater(.5,.52));on('feed'");
    patch("$('stage').onclick=e=>{if(e.target.closest('button'))return;let [x,y]=pos(e,$('stage'));if(mode==='feed')", "$('stage').onclick=e=>{if(e.target.closest('button'))return;useWater(...pos(e,$('stage')))}}function useWater(x,y){if(!playing||paused)return;x=Math.max(0,Math.min(1,x));y=Math.max(0,Math.min(1,y));if(mode==='feed')");
    patch("pref.decorations=decorations;save();render()}}}function settingsChanged(){render()}","pref.decorations=decorations;save();render()}}function settingsChanged(){render()}");
  }
  return replaceOnce(html,'<script>','<script>'+marker,id);
}
