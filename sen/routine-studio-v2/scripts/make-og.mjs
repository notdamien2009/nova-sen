// Builds scripts/og.html (1200×630 share image source). Render it with a headless browser to public/og.png.
import fs from "node:fs";
const src = fs.readFileSync(
  new URL("../lib/icons.ts", import.meta.url),
  "utf8",
);
const ICONS = {};
for (const m of src.matchAll(/^\s*"?([\w-]+)"?:\s*'([^']+)',?$/gm))
  ICONS[m[1]] = m[2];
const C = {
  morning: ["#FFF1D6", "#FFC64D"],
  care: ["#DDF3FF", "#7CC8F2"],
  food: ["#FFE4DC", "#FF9C7D"],
  out: ["#FFEFD9", "#F7B267"],
  bedtime: ["#E3E7FB", "#8E9CE8"],
};
const ic = (n, c, s) =>
  `<span class="ic" style="--t:${C[c][0]};--a:${C[c][1]};width:${s}px;height:${s}px"><svg viewBox="0 0 48 48">${ICONS[n]}</svg></span>`;
const logo = fs.readFileSync(
  new URL("../public/icon.svg", import.meta.url),
  "utf8",
);
const rows = [
  ["wake", "morning", "Wake up"],
  ["dress", "care", "Get dressed"],
  ["breakfast", "food", "Breakfast"],
  ["teeth", "care", "Brush teeth"],
  ["shoes", "out", "Shoes and coat"],
];
const html = `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Nunito:wght@600;800;900&display=swap" rel="stylesheet"><style>
*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;overflow:hidden;font-family:Nunito,sans-serif;color:#18213a;background:radial-gradient(70% 90% at 100% 0%,#e3e6ff 0%,transparent 60%),radial-gradient(60% 80% at 0% 100%,#fff0cc 0%,transparent 60%),#f6f7fc}
.ic{display:inline-grid;place-items:center;background:var(--t);border-radius:28%;flex:none}.ic svg{width:80%;height:80%;fill:none;stroke:#23304f;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}.ic .a{fill:var(--a)}.ic .w{fill:#fff}
.left{position:absolute;left:72px;top:70px;width:560px}.brand{display:flex;align-items:center;gap:14px;font-weight:900;font-size:34px;letter-spacing:-.03em}.brand svg{width:60px;height:60px}.brand i{font-style:normal;color:#b57912}.brand b{color:#4f5bd5}
h1{font-size:66px;line-height:1.04;letter-spacing:-.035em;margin:40px 0 20px;font-weight:900}h1 span{color:#4f5bd5}
p{font-size:27px;color:#3a4562;margin:0 0 30px;font-weight:600;line-height:1.35}
.chips{display:flex;gap:12px}.chip{background:#fff;border-radius:999px;padding:10px 20px;font-weight:800;font-size:21px;box-shadow:0 6px 18px rgba(24,33,58,.08)}.chip:before{content:"✓ ";color:#1d8f6a}
.paper{position:absolute;left:640px;top:96px;width:300px;background:#fff;border-radius:18px;padding:22px 20px;box-shadow:0 24px 60px rgba(40,48,120,.18);transform:rotate(-6deg)}.paper h3{margin:0 0 8px;font-size:22px;font-weight:900}.row{display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1.5px solid #eceef5;font-weight:800;font-size:18px}
.phone{position:absolute;right:64px;top:40px;width:270px;height:560px;background:#111726;border-radius:46px;padding:13px;box-shadow:0 30px 70px rgba(30,36,90,.35)}.scr{height:100%;border-radius:35px;background:#f6f7fc;padding:46px 16px 16px;display:flex;flex-direction:column;gap:12px}
.dots{display:flex;gap:6px;justify-content:center}.dots i{width:20px;height:7px;border-radius:4px;background:#dde1f2}.dots i.d{background:#9aa3f2}.dots i.n{background:#4f5bd5;width:30px}
.now{background:#eceefe;border:2.5px solid #4f5bd5;border-radius:26px;padding:14px;display:grid;justify-items:center;gap:8px}.now small,.mini small{font-size:12px;letter-spacing:.16em;font-weight:900;color:#5f6985}.now b{font-size:27px;font-weight:900}
.minis{display:grid;grid-template-columns:1fr 1fr;gap:9px}.mini{background:#fff;border-radius:18px;padding:9px;display:grid;justify-items:center;gap:4px;font-weight:800;font-size:15px}
.track{height:11px;border-radius:9px;background:#e3e6f5;overflow:hidden}.track i{display:block;width:45%;height:100%;background:linear-gradient(90deg,#9aa3f2,#4f5bd5)}
.done{margin-top:auto;background:#4f5bd5;color:#fff;text-align:center;font-weight:900;font-size:24px;padding:16px;border-radius:20px}
</style></head><body>
<div class="left"><div class="brand">${logo}<span><i>Golden Steps</i><b> Routines</b></span></div>
<h1>Calmer mornings,<br><span>one picture</span> at a time.</h1>
<p>Free picture routines for children. Run it on your phone or print it for the fridge.</p>
<div class="chips"><span class="chip">Free</span><span class="chip">No sign-up</span><span class="chip">Prints on A4</span></div></div>
<div class="paper"><h3>Morning routine</h3>${rows.map(([n, c, l]) => `<div class="row">${ic(n, c, 38)}${l}</div>`).join("")}</div>
<div class="phone"><div class="scr"><div class="dots"><i class="d"></i><i class="d"></i><i class="d"></i><i class="n"></i><i></i><i></i></div>
<div class="now"><small>NOW</small>${ic("teeth", "care", 110)}<b>Brush teeth</b></div>
<div class="minis"><div class="mini"><small>NEXT</small>${ic("shoes", "out", 46)}Shoes</div><div class="mini"><small>THEN</small>${ic("leave", "out", 46)}Leave</div></div>
<div class="track"><i></i></div><div class="done">✓ Done</div></div></div>
</body></html>`;
fs.writeFileSync(new URL("./og.html", import.meta.url), html);
console.log("icons parsed:", Object.keys(ICONS).length);
