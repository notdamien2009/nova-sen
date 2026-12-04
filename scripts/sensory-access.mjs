// Only the five reviewed Sensory Play entries use this bridge.
// The original archive is not modified. Preferences are display values, never pupil IDs.
const instructions = {
  "ant-smasher": "Tap an ant or press Enter or Space in the play area. Reduced motion keeps ants still.",
  "bubble-garden": "Tap a bubble or press Enter or Space in the play area. Reduced motion keeps bubbles still.",
  "beat-pad": "Tap an instrument or use Tab and Enter to play it. Turn sound on only if you want to listen.",
  "colour-ripple": "Tap the water or press Enter or Space to make a ripple. Use Pause whenever you like.",
  "glow-trails": "Tap to make a mark, move to draw, or use the arrow keys and Enter in the play area.",
};
function once(html, needle, replacement, id) {
  if (html.split(needle).length !== 2) throw Error("Sensory game source changed: " + id + " — " + needle);
  return html.replace(needle, replacement);
}
export function addSensoryAccess(source, id) {
  if (!Object.hasOwn(instructions, id)) return source;
  const setup = '<script>' + String(function setupNOVA() {
    const params = new URLSearchParams(location.search);
    const root = document.documentElement;
    const font = Number(params.get("nova-font"));
    const theme = params.get("nova-theme");
    root.dataset.novaTheme = ["cream","white","dark","contrast"].includes(theme) ? theme : "original";
    root.dataset.novaSpacing = params.get("nova-spacing") === "on" ? "on" : "off";
    root.style.setProperty("--nova-game-scale", [100,110,125,140].includes(font) ? font / 100 : 1);
    window.novaGamePrefs = Object.freeze({
      reduced: params.get("nova-motion") === "off" || matchMedia("(prefers-reduced-motion: reduce)").matches,
      quiet: params.get("nova-sound") === "off",
    });
  }) + ';setupNOVA();</script>';
  const finish = '<script>' + String(function finishNOVA() {
    const sound = document.getElementById("sound");
    if (window.novaGamePrefs.quiet && sound) {
      sound.disabled = true;
      sound.textContent = "Sound off in settings";
      sound.setAttribute("aria-pressed", "false");
      const slider = document.getElementById("volume");
      if (slider) slider.disabled = true;
    }
    const motion = document.getElementById("motion");
    if (motion) {
      const sync = () => document.documentElement.dataset.novaMotion =
        motion.getAttribute("aria-pressed") === "true" ? "off" : "on";
      sync();
      motion.addEventListener("click", sync);
    }
    const area = document.getElementById("canvas");
    if (area) area.setAttribute("aria-describedby", "nova-game-keys");
    // The parent viewer keeps a persistent Close activity button. The game
    // emits a plain link only for stand-alone use.
    if (window.parent !== window) {
      const link = document.querySelector("header a");
      if (link) link.hidden = true;
    }
  }) + ';finishNOVA();</script>';
  let html = once(source, "</head>", setup + '<style>' + [
    'html{font-size:calc(100% * var(--nova-game-scale,1))}',
    'body{font-size:1.125rem!important}',
    'a[hidden]{display:none!important}',
    '.hint,.status,.tools label{font-size:1rem!important}',
    'button,.swatch{min-width:44px!important;min-height:44px!important}',
    ':is(button,a,input,canvas):focus-visible{outline:3px solid #ffdc63!important;outline-offset:4px}',
    '.swatch[aria-pressed="true"]::after{content:"✓";color:#000;background:#fff;border-radius:50%;padding:0 .2em}',
    'html[data-nova-motion="off"] *,html[data-nova-motion="off"] *::before,html[data-nova-motion="off"] *::after{animation:none!important;transition:none!important}',
    'html[data-nova-spacing="on"] :is(button,p,label){letter-spacing:.04em;word-spacing:.1em;line-height:1.55}',
    'html[data-nova-theme="contrast"] body{background:#000!important;color:#fff!important}',
    'html[data-nova-theme="contrast"] :is(header,.tools label,button:not(.swatch)){background:#000!important;color:#fff!important;border-color:#fff!important}',
    'html[data-nova-theme="contrast"] :is(.hint,.status,small,a,.brand){color:#fff!important}',
    'html[data-nova-theme="contrast"] :is(button,a,input,canvas):focus-visible{outline:3px solid #ffdc63!important}',
    'html[data-nova-theme="cream"] body{background:#171e2a!important}',
    'html[data-nova-theme="white"] body{background:#223149!important}',
    'html[data-nova-theme="dark"] body{background:#09111f!important}',
  ].join('') + '</style></head>', id);
  html = html.replace(/<p class="hint">.*?<\/p>/, '<p class="hint" id="nova-game-keys">' + instructions[id] + '</p>');
  html = html.replace(/  <p class="hint">For sensory comfort.*?<\/p>\n|  <p class="hint">I specifically changed.*?<\/p>\n/g, '');
  html = once(html, "calm=matchMedia('(prefers-reduced-motion: reduce)').matches", "calm=window.novaGamePrefs.reduced", id);
  html = once(html, "muted=!muted;", "if(window.novaGamePrefs.quiet)return; muted=!muted;", id);
  if (id === 'ant-smasher') {
    html = once(html, "stepAnt(a,dt,ts)", "stepAnt(a,calm?0:dt,calm?0:ts)", id);
    html = once(html, "drawFx(dt)} requestAnimationFrame", "if(calm){fx=[]}else{drawFx(dt)}} requestAnimationFrame", id);
  } else if(id === 'bubble-garden') {
    html = once(html, "background(ts); const target", "background(calm?0:ts); const target", id);
    html = once(html, "spawn(bubbles.length<target/2)", "spawn(calm||bubbles.length<target/2)", id);
    html = once(html, "for(const b of bubbles){b.age+=dt;", "for(const b of bubbles){if(calm){b.x=Math.max(b.r,Math.min(Math.max(b.r,W-b.r),b.x));b.y=Math.max(b.r,Math.min(Math.max(b.r,H-b.r),b.y));}b.age+=calm?0:dt;", id);
    html = once(html, "b.x+=", "b.x+=calm?0:", id);
    html = once(html, "b.y+=", "b.y+=calm?0:", id);
    html = once(html, "for(const p of particles){", "if(calm)particles=[]; for(const p of particles){", id);
  } else if(id === 'beat-pad') {
    html = once(html, "glowPulse=1; burst(i,el);", "if(!calm){glowPulse=1; burst(i,el);}", id);
  } else if(id === 'colour-ripple') {
    html = once(html, "function splash(x,y){", "function splash(x,y){if(paused)return;", id);
    html = once(html, "bg(ts); for(const b of blooms)", "bg(calm?0:ts); if(calm)sparkles=[]; for(const b of blooms)", id);
  } else if(id === 'glow-trails') {
    html = once(html, "drawBg(ts); for(const seg", "drawBg(calm?0:ts); if(calm)sparks=[]; for(const seg", id);
    html = once(html, "trailPoints(p,p).forEach", "trailPoints(p,[p[0]+0.1,p[1]]).forEach", id);
    html = once(html, "if(paused) return; const d={ArrowUp", "if(paused) return; if(e.key==='Enter'||e.key===' '){e.preventDefault();pointerStart(-1,[Math.min(W-1,cursor[0]),Math.min(H-1,cursor[1])]);active.delete(-1);return;} const d={ArrowUp", id);
  }
  // Draw the first frame immediately, including when an embedded frame is
  // below the fold and its first animation callback is deferred by the browser.
  html = once(html, "} requestAnimationFrame(loop);", "} loop(performance.now());", id);
  return once(html, "</body>", finish + "</body>", id);
}
