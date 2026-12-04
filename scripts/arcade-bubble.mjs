// Bubble Garden only. Apply after accessibility and held-gesture transforms.
function range(s,start,end,body){
 const a=s.indexOf(start),b=s.indexOf(end,a+start.length);
 if(a<0||b<a)throw new Error('Bubble Garden source changed near '+start);
 return s.slice(0,a)+body+'\n'+s.slice(b);
}
export function enhanceBubbleGarden(html,id){
 if(id!=='bubble-garden'||html.includes('data-nova-bubble-premium'))return html;
 html=html
 .replace('</head>',`<style data-nova-bubble-premium>
 body{background:radial-gradient(ellipse at 48% 0%,#30425c 0%,#17293d 47%,#0c192b 100%)}
 main{max-width:1120px}h1{letter-spacing:-.045em;font-weight:850}
 .bubble-eyebrow{color:#b6e4d8;font-size:.84rem;font-weight:750;letter-spacing:.12em;margin:.1rem 0 .3rem;text-transform:uppercase}
 .bubble-intro{margin:.25rem 0 .45rem;max-width:44rem;color:#e3f2fa}
 .arena{border:1px solid #90bbb9;border-radius:24px;box-shadow:0 16px 36px #06141fa1,inset 0 0 30px #bbdef717;height:clamp(310px,58dvh,650px)}
 .tools{gap:.46rem .6rem}
 #canvas:focus-visible{outline-offset:-6px!important}
 #canvas{cursor:crosshair}
 .bubble-note{color:#d0e5ee;font-size:.92rem;margin:.5rem 0 0}
 @media(max-width:640px){main{padding:8px 12px 17px}header{padding:10px 13px}.arena{height:clamp(285px,50dvh,535px);border-radius:18px}.tools{gap:.38rem}}
 html[data-nova-theme="contrast"] .arena{border:2px solid white}
 </style></head>`)
 .replace('<h1>🫧 Bubble Garden Deluxe</h1>','<p class="bubble-eyebrow">A quiet place to play</p><h1>Bubble Garden</h1><p class="bubble-intro">No score, no timer. Stay for a moment or play for as long as you like.</p>')
 .replace(/(<p class="hint" id="nova-game-keys">)[\s\S]*?(<\/p>)/,'$1Tap anywhere to make a soft ripple. Tap or sweep over bubbles to pop them. In the play area, Enter or Space works too.$2')
 .replace('<p class="status">Play count: <span id="count">0</span></p>','<p class="bubble-note">Sound is off to start. You can pause whenever you like.</p>')
 .replace('Bubble count <input id="density" type="range" min="4" max="18" value="10">','Bubbles on screen <input id="density" type="range" min="3" max="10" value="6">')
 .replace("calm?'Motion: gentle':'Motion: lively'","calm?'Motion: still':'Motion: soft drift'")
 .replace('muted=true,volume=.3','muted=true,volume=.25');
 html=html.replace('max="100" value="30"','max="100" value="25"');
 html=html.replace('if(muted||paused) return;', 'if(muted||paused||volume<=0) return;');
 html=html.replace('o.frequency.exponentialRampToValueAtTime(freq*1.6,t+.35); g.gain.setValueAtTime(volume*.18,t);','o.frequency.exponentialRampToValueAtTime(freq*1.1,t+.32); g.gain.setValueAtTime(.0005,t); g.gain.linearRampToValueAtTime(Math.max(.002,volume*.13),t+.045);');
 html=html.replace('let W=0,H=0,bubbles=[],particles=[],last=0;',`let W=0,H=0,bubbles=[],particles=[],last=0;
 let rings=[], lastWater=-Infinity, lastNote=-Infinity, touchHue=0;
 const bubbleLarge=()=>new URLSearchParams(location.search).get('nova-targets')==='large';
 const tones=[261.63,329.63,392,440,523.25];
 function gardenNote(){const t=performance.now();if(t-lastNote<160)return;lastNote=t;note(tones[(touchHue++)%tones.length]);}
 function gardenRing(x,y,col,strong){const t=performance.now();if(!strong&&t-lastWater<145)return;lastWater=t;rings.push({x,y,col,strong,age:0});if(rings.length>14)rings.shift();}
 window.addEventListener('nova-targets-change',()=>{bubbles=[];rings=[];});`);
 html=range(html,'function spawn(','function pos(',`
 function spawn(){
   if(W<1||H<1)return;
   const maxR=Math.min((bubbleLarge()?62:48),W*.24,H*.24), minR=Math.min(maxR,bubbleLarge()?45:29), r=rand(minR,maxR);
   let x=W/2,y=H/2;
   for(let i=0;i<9;i++){
     x=rand(r+5,Math.max(r+5,W-r-5));y=rand(r+5,Math.max(r+5,H-r-5));
     if(!bubbles.some(b=>Math.hypot(b.x-x,b.y-y)<(b.r+r)*.78))break;
   }
   bubbles.push({x,y,r,col:cols[Math.floor(Math.random()*cols.length)],vx:rand(-8,8),vy:rand(-10,-4),phase:rand(0,9)});
 }
 function burst(b){gardenRing(b.x,b.y,b.col,true);gardenNote();}
 `);
 html=range(html,'function tryPop(','(function heldSurface',`
 function tryPop(x,y){
   if(paused)return;
   const idx=bubbles.findIndex(b=>Math.hypot(b.x-x,b.y-y)<=b.r+(bubbleLarge()?9:4));
   if(idx>=0){const [b]=bubbles.splice(idx,1);burst(b);}
   else gardenRing(x,y,'#bfe5ed',false);
 }
 `);
 html=html.replace("if(bubbles[0]) tryPop(bubbles[0].x,bubbles[0].y)", "if(bubbles[0]) tryPop(bubbles[0].x,bubbles[0].y); else tryPop(W/2,H/2)");
 html=html.replace("bubbles=[]; particles=[]; count=0; $('count').textContent=0", "bubbles=[]; particles=[]; rings=[]; lastWater=-Infinity");
 html=range(html,'function drawBubble(','</script>',`
 function drawBubble(b){
   const {x,y,r,col}=b;
   const edge=ctx.createLinearGradient(x-r,y-r,x+r,y+r);
   edge.addColorStop(0,'#e5ffff');edge.addColorStop(.27,col);edge.addColorStop(.66,'#91c5e8bb');edge.addColorStop(1,'#eefff5d9');
   const glow=ctx.createRadialGradient(x-r*.32,y-r*.37,2,x,y,r);
   glow.addColorStop(0,'#efffff88');glow.addColorStop(.54,col+'36');glow.addColorStop(.84,col+'12');glow.addColorStop(1,col+'63');
   ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=glow;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=2;ctx.stroke();
   ctx.beginPath();ctx.arc(x,y,r*.82,3.48,4.42);ctx.strokeStyle='#f5ffffbb';ctx.lineWidth=Math.max(2,r*.055);ctx.lineCap='round';ctx.stroke();
   ctx.beginPath();ctx.arc(x,y,r*.83,.35,1.16);ctx.strokeStyle=col+'91';ctx.lineWidth=2;ctx.stroke();
   ctx.beginPath();ctx.arc(x-r*.27,y-r*.57,Math.max(1.4,r*.04),0,Math.PI*2);ctx.fillStyle='#fbffffd6';ctx.fill();
 }
 function background(t){
   const g=ctx.createLinearGradient(0,0,0,H);
   g.addColorStop(0,'#1b4057');g.addColorStop(.57,'#163347');g.addColorStop(1,'#122a40');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
   const glow=ctx.createRadialGradient(W*.27,H*.12,1,W*.27,H*.12,Math.max(W*.63,H*.72,2));
   glow.addColorStop(0,'#7ccbc448');glow.addColorStop(1,'#7ccbc400');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
   for(let i=0;i<22;i++){
     const x=((i*167+19)+(calm?0:t*.002*(1+i%3)))%W, y=(i*97+61)%H;
     ctx.beginPath();ctx.arc(x,y,1.3+(i%3)*.8,0,Math.PI*2);ctx.fillStyle=i%2?'#e7ffff25':'#c7bee82f';ctx.fill();
   }
   for(let j=0;j<3;j++){
     ctx.beginPath();ctx.moveTo(0,H);ctx.lineTo(0,H*(.76+j*.062));ctx.bezierCurveTo(W*.28,H*(.66+j*.065),W*.72,H*(.92+j*.03),W,H*(.79+j*.056));ctx.lineTo(W,H);ctx.closePath();ctx.fillStyle=['#578c9635','#547e9142','#305a715b'][j];ctx.fill();
   }
 }
 function loop(ts){
   const dt=Math.min(.033,Math.max(0,((ts-last)||16)/1000));last=ts;
   if(!paused&&W>0&&H>0){
     background(ts);
     const target=Number($('density').value);
     if(bubbles.length>target)bubbles.length=target;
     while(bubbles.length<target)spawn();
     for(const b of bubbles){
       if(!calm){
         b.x+=(b.vx+Math.sin(ts*.00033+b.phase)*4)*dt;b.y+=b.vy*dt;
         if(b.x<b.r||b.x>W-b.r)b.vx=(b.x<b.r?1:-1)*Math.max(4,Math.abs(b.vx));
         if(b.y<b.r||b.y>H-b.r)b.vy=(b.y<b.r?1:-1)*Math.max(4,Math.abs(b.vy));
       }
       b.x=Math.max(b.r,Math.min(W-b.r,b.x));b.y=Math.max(b.r,Math.min(H-b.r,b.y));drawBubble(b);
     }
     for(const ring of rings){
       ring.age+=dt;
       const life=calm?.56:.95,f=Math.min(1,ring.age/life), r=calm?(ring.strong?31:22):(ring.strong?15+f*47:10+f*33);
       ctx.save();ctx.globalAlpha=(1-f)*(ring.strong?.76:.46);ctx.strokeStyle=ring.col;ctx.lineWidth=ring.strong?2:1.5;ctx.beginPath();ctx.arc(ring.x,ring.y,r,0,Math.PI*2);ctx.stroke();
       if(ring.strong){ctx.globalAlpha*=.4;ctx.beginPath();ctx.arc(ring.x,ring.y,r*.76,0,Math.PI*2);ctx.stroke();}ctx.restore();
     }
     rings=rings.filter(q=>q.age<(calm?.56:.95));
   }
   requestAnimationFrame(loop);
 }
 loop(performance.now());
 `);
 return html;
}
