// Fun one-off pop-up for the mat_ng17 account. Shows on his next 5 visits.
(async function () {
  const TARGET = 'mat_ng17';
  const TIMES = 5;
  try {
    const A = window.NovaAccount;
    if (!A || !A.ready) return;
    const user = await A.ready;
    if (!user || !user.id) return;
    const email = String(user.email || '').toLowerCase();
    const meta = user.user_metadata || {};
    const names = [email.split('@')[0], meta.username, meta.user_name, meta.name, meta.full_name]
      .map(v => String(v || '').toLowerCase().trim());
    if (!names.includes(TARGET)) return;
    const key = 'nova-salesman-popup:' + user.id;
    const seen = Number(localStorage.getItem(key) || 0);
    if (seen >= TIMES) return;
    localStorage.setItem(key, String(seen + 1));

    const css = document.createElement('style');
    css.textContent = `
.sm-dim{position:fixed;inset:0;z-index:99999;background:rgba(20,5,40,.6);display:grid;place-items:center;padding:16px}
.sm-card{max-width:440px;width:100%;background:linear-gradient(160deg,#ffe14d,#ff9f1c 55%,#ff4fa3);border-radius:28px;padding:28px 26px 26px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.45),0 0 0 6px #fff inset;font-family:'Segoe UI',Arial,sans-serif;animation:smwob 1.6s ease-in-out infinite}
@keyframes smwob{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg) scale(1.03)}}
.sm-emoji{font-size:72px;line-height:1}
.sm-badge{display:inline-block;margin:10px 0 6px;background:#7b2cff;color:#fff;font-weight:900;letter-spacing:2px;font-size:13px;padding:6px 14px;border-radius:999px;transform:rotate(3deg)}
.sm-card h2{margin:6px 0 4px;font-size:36px;line-height:1.05;color:#2b0a4a;font-weight:900;text-shadow:3px 3px 0 #fff}
.sm-card p{margin:8px 0 18px;font-size:19px;color:#3a0f5c;font-weight:700}
.sm-stars{font-size:26px;letter-spacing:6px}
.sm-ok{font-size:24px;font-weight:900;color:#fff;background:#00b86b;border:0;border-radius:18px;padding:14px 44px;box-shadow:0 7px 0 #007a47;cursor:pointer}
.sm-c{position:fixed;top:-20px;z-index:100000;width:12px;height:18px;border-radius:3px;pointer-events:none;animation:smfall linear forwards}
@keyframes smfall{to{transform:translateY(110vh) rotate(720deg)}}
@media (prefers-reduced-motion:reduce){.sm-card{animation:none}}`;
    document.head.appendChild(css);

    const dim = document.createElement('div');
    dim.className = 'sm-dim';
    dim.setAttribute('role', 'dialog');
    dim.setAttribute('aria-modal', 'true');
    dim.setAttribute('aria-label', 'Top sales man account');
    dim.innerHTML = `<div class="sm-card">
      <div class="sm-emoji">🕴️💼🤑</div>
      <div class="sm-badge">VERIFIED LEGEND</div>
      <h2>TOP SALES MAN ACCOUNT</h2>
      <div class="sm-stars">⭐⭐⭐⭐⭐</div>
      <p>The best sales man in town.<br>Could sell sand in a desert. 🏜️</p>
      <button class="sm-ok" type="button">OK, I KNOW 😎</button></div>`;
    document.body.appendChild(dim);
    const ok = dim.querySelector('.sm-ok');
    ok.focus();

    ok.addEventListener('click', () => {
      dim.remove();
      const cols = ['#ff4fa3', '#ffe14d', '#00d084', '#3fa9ff', '#7b2cff', '#ff7a1c'];
      for (let i = 0; i < 180; i++) {
        const c = document.createElement('div');
        c.className = 'sm-c';
        c.style.left = Math.random() * 100 + 'vw';
        c.style.background = cols[i % cols.length];
        c.style.animationDuration = 2 + Math.random() * 2.5 + 's';
        c.style.animationDelay = Math.random() * 0.8 + 's';
        document.body.appendChild(c);
        setTimeout(() => c.remove(), 6000);
      }
    });
  } catch (e) { /* never break the site for a joke */ }
})();
