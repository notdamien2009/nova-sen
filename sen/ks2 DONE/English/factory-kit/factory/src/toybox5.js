/* ===== NOVA Kids v2 toy-box part 5 (KS2 English): sentence board scene, gap-fill, punctuation tap / spot-the-mistake,
   sentence builder, reading passage with Retrieve / Infer / Vocabulary questions ===== */
(function(){
'use strict';
var N = window.NOVA, h = N.h, S = N.s;
function W(ms, anim){ return N.wait(anim ? ms : 0); }
function pop(el, anim){ if (anim && el && !N.reduced()){ el.classList.remove('appear'); if (el.getBBox) el.getBBox(); el.classList.add('appear'); } }
function chain(list, fn){ return list.reduce(function(p, x, i){ return p.then(function(){ return fn(x, i); }); }, Promise.resolve()); }
var YEL = 'var(--chalk-yellow)', PINK = '#ff4fa3', BLUE = '#2ec4ff', GREEN = '#29d17a', ORANGE = '#ff9f1c', CH = 'var(--chalk)';
var COLC = {y:YEL, p:PINK, b:BLUE, g:GREEN, o:ORANGE, w:CH};
function col(c){ return COLC[c] || c || YEL; }
function finish(root, done, prog, msg){ root.setAttribute('data-expect', ''); root.setAttribute('data-state', 'done'); if (prog) prog.textContent = msg || 'All done!'; N.confetti(35); N.react && N.react(true); if (done) done(); }
function nope(btn, status, hint){ N.sfx.bad(); if (btn){ btn.classList.add('shake'); setTimeout(function(){ btn.classList.remove('shake'); }, 400); } status.innerHTML = N.fmt('Not quite. ' + (hint || 'Look again!')); status.className = 'status'; }
function good(status, why){ N.sfx.good(); status.innerHTML = N.fmt('✅ ' + (why || 'Yes!')); status.className = 'status good'; }

/* ---------- SENTENCE scene: word cards on Jeff's board (highlight, swap, insert, strike, tag, split) ---------- */
N.scenes.sentence = function(svg, cfg){
var VW = 800, PAD = 20, GAP = 14, FS = cfg.size || 48, CH_W = FS * .55, RH = FS + 44;
var words = cfg.words.map(function(w){ return {t:String(w), c:null, strike:false, tag:null, ring:false, ghost:false}; });
var cap = cfg.caption || '', gAll = S('g', {}, svg);
function wd(t){ return Math.max(44, t.length * CH_W + 26); }
function layout(){ var x = PAD, y = 70, rows = 1; words.forEach(function(w){ var ww = wd(w.t); if (x + ww > VW - PAD){ x = PAD; y += RH + 24; rows++; } w.x = x; w.y = y; w.w = ww; x += ww + GAP; });
var used = []; words.forEach(function(w){ used[w.y] = Math.max(used[w.y] || 0, w.x + w.w); });
words.forEach(function(w){ w.dx = (VW - used[w.y] - PAD) / 2; }); return y + RH + 40; }
function draw(changed, anim){ gAll.innerHTML = ''; var bot = layout(), H = Math.max(cfg.minH || 330, bot), dy = Math.max(0, (H - bot) / 2);
svg.setAttribute('viewBox', '0 0 ' + VW + ' ' + H); words.forEach(function(w){ w.y += dy; });
if (cap) S('text', {x:VW / 2, y:38, 'text-anchor':'middle', 'font-size':26, 'font-weight':900, fill:YEL, text:cap}, gAll);
words.forEach(function(w, i){ var g = S('g', {}, gAll), x = w.x + w.dx, c = w.c ? col(w.c) : CH;
S('rect', {x:x, y:w.y, width:w.w, height:RH - 6, rx:12, fill:w.ring ? 'rgba(255,226,122,.16)' : 'rgba(255,255,255,.05)', stroke:w.ring ? YEL : (w.c ? c : 'rgba(255,255,255,.35)'), 'stroke-width':w.ring ? 4 : 2.5, 'stroke-dasharray':w.ghost ? '8 6' : null}, g);
S('text', {x:x + w.w / 2, y:w.y + RH / 2 + FS * .3, 'text-anchor':'middle', 'font-size':FS, 'font-weight':800, fill:c, 'font-family':'var(--font-chalk)', text:w.t}, g);
if (w.strike) S('line', {x1:x + 6, y1:w.y + RH - 14, x2:x + w.w - 6, y2:w.y + 8, stroke:PINK, 'stroke-width':5, 'stroke-linecap':'round'}, g);
if (w.tag) S('text', {x:x + w.w / 2, y:w.y + RH + 20, 'text-anchor':'middle', 'font-size':19, 'font-weight':900, fill:col(w.tagc || 'p'), text:w.tag}, g);
if (changed && changed.indexOf(i) >= 0) pop(g, anim); }); }
draw();
function idx(i){ return i < 0 ? words.length + i : i; }
return {apply:function(a, anim){
if (a.caption != null){ cap = a.caption; draw(); return W(250, anim); }
if (a.hl != null){ var l = [].concat(a.hl).map(idx); l.forEach(function(i){ words[i].ring = true; if (a.color) words[i].c = a.color; }); draw(l, anim); if (anim) N.sfx.pop(); return W(350, anim); }
if (a.color){ var l2 = [].concat(a.color.i).map(idx); l2.forEach(function(i){ words[i].c = a.color.c || 'y'; }); draw(l2, anim); if (anim) N.sfx.pop(); return W(300, anim); }
if (a.swap){ var j = idx(a.swap.i); words[j].t = a.swap.text; words[j].c = a.swap.color || 'g'; words[j].strike = false; words[j].ghost = false; draw([j], anim); if (anim) N.sfx.good(); return W(400, anim); }
if (a.insert){ var k = a.insert.at; words.splice(k, 0, {t:a.insert.text, c:a.insert.color || 'g'}); draw([k], anim); if (anim) N.sfx.pop(); return W(400, anim); }
if (a.strike != null){ var s = idx(a.strike); words[s].strike = true; draw([s], anim); if (anim) N.sfx.bad(); return W(350, anim); }
if (a.tag){ var t = idx(a.tag.i); words[t].tag = a.tag.text; words[t].tagc = a.tag.color; draw([t], anim); if (anim) N.sfx.tick(); return W(300, anim); }
if (a.split){ var p = idx(a.split.i), parts = a.split.parts, cols = a.split.colors || ['w', 'o']; var nw = parts.map(function(t, m){ return {t:t, c:cols[m % cols.length]}; });
words.splice.apply(words, [p, 1].concat(nw)); draw(nw.map(function(_, m){ return p + m; }), anim); if (anim) N.sfx.pop(); return W(450, anim); }
if (a.join){ var q = idx(a.join.i), n = a.join.n || 2, txt2 = a.join.text || words.slice(q, q + n).map(function(w){ return w.t; }).join(''); words.splice(q, n, {t:txt2, c:a.join.color || 'g'}); draw([q], anim); if (anim) N.sfx.good(); return W(450, anim); }
if (a.add){ words.push({t:a.add, c:a.addColor || 'g'}); draw([words.length - 1], anim); if (anim) N.sfx.pop(); return W(350, anim); }
if (a.reset){ words = a.reset.map(function(w){ return {t:String(w)}; }); draw(words.map(function(_, i){ return i; }), anim); return W(350, anim); }
return Promise.resolve(); }};
};

/* ---------- GAPFILL: tap the word that fits each gap ---------- */
N.widgets.gapfill = function(cfg, done){
var items = cfg.items, i = 0, g = 0, root = h('div', {class:'widget eng gapfill'}), sent = h('div', {class:'engsent', 'aria-live':'polite'}), tray = h('div', {class:'engtray'}), status = h('div', {class:'status', 'aria-live':'polite'}), prog = h('div', {class:'readout'});
function show(){ var it = items[i], parts = it.text.split('___'); g = 0; sent.innerHTML = ''; tray.innerHTML = '';
parts.forEach(function(p, k){ sent.appendChild(h('span', {html:N.fmt(p)})); if (k < parts.length - 1) sent.appendChild(h('span', {class:'gap', 'data-gap':k}, '?')); });
var opts = it.opts || cfg.opts; N.shuffle(opts, N.hash(it.text)).forEach(function(o){ var b = h('button', {class:'tile engtile', type:'button', 'data-w':o}, o);
b.addEventListener('click', function(){ if (i >= items.length) return; var it2 = items[i], want = [].concat(it2.ans)[g];
if (o === want){ var gp = sent.querySelector('.gap[data-gap="' + g + '"]'); gp.textContent = o; gp.classList.add('filled'); N.sfx.pop(); g++;
if (g >= [].concat(it2.ans).length){ good(status, it2.why); i++; if (i >= items.length) finish(root, done, prog, 'All gaps filled!'); else { root.setAttribute('data-expect', [].concat(items[i].ans)[0]); setTimeout(show, N.reduced() ? 0 : 900); } }
else root.setAttribute('data-expect', [].concat(it2.ans)[g]); }
else nope(b, status, it2.hint); }); tray.appendChild(b); });
root.setAttribute('data-expect', [].concat(it.ans)[0]); prog.textContent = 'Sentence ' + (i + 1) + ' of ' + items.length; pop(sent, true); }
if (cfg.prompt) root.appendChild(h('p', {class:'lead', html:N.fmt(cfg.prompt)}));
root.append(sent, tray, prog, status); show(); return root; };

/* ---------- WORDTAP: punctuation tap (capitals / insert marks) and spot-the-mistake ---------- */
function wordtap(kindDefault){ return function(cfg, done){
var items = cfg.items, i = 0, root = h('div', {class:'widget eng wordtap'}), line = h('div', {class:'engsent tapline'}), status = h('div', {class:'status', 'aria-live':'polite'}), prog = h('div', {class:'readout'}), left = [];
function key(it, n){ return (it.kind || kindDefault) === 'mark' ? 'g' + n : 'w' + n; }
function show(){ var it = items[i], kind = it.kind || kindDefault; line.innerHTML = ''; left = it.need.slice();
it.words.forEach(function(w, n){
var b = h('button', {class:'wbtn', type:'button', 'data-k':'w' + n, 'aria-label':'Word ' + w}, w);
if (kind !== 'mark') b.addEventListener('click', function(){ tap(b, 'w' + n, n); });
else b.disabled = true; line.appendChild(b);
if (kind === 'mark'){ var gb = h('button', {class:'gapbtn', type:'button', 'data-k':'g' + n, 'aria-label':'Space after ' + w}, '·'); gb.addEventListener('click', function(){ tap(gb, 'g' + n, n); }); line.appendChild(gb); } });
root.setAttribute('data-expect', key(it, left[0])); prog.textContent = (it.count === false ? '' : (left.length > 1 ? left.length + ' to find · ' : '')) + 'Sentence ' + (i + 1) + ' of ' + items.length; pop(line, true); }
function tap(b, k, n){ if (i >= items.length) return; var it = items[i], kind = it.kind || kindDefault, pos = left.indexOf(n);
if (pos < 0 || b.classList.contains('fixed')){ nope(b, status, it.hint); return; }
left.splice(pos, 1); b.classList.add('fixed'); N.sfx.pop();
if (kind === 'cap') b.textContent = b.textContent.charAt(0).toUpperCase() + b.textContent.slice(1);
else if (kind === 'mark') { b.textContent = (it.marks && it.marks[n]) || it.mark || '.'; b.classList.add('mark'); }
else { var fx = typeof it.fix === 'object' ? it.fix[n] : it.fix; b.innerHTML = '<s>' + N.esc(b.textContent) + '</s> ' + N.esc(fx); }
if (!left.length){ good(status, it.why); i++; if (i >= items.length) finish(root, done, prog, cfg.doneText || 'All fixed!'); else { root.setAttribute('data-expect', key(items[i], items[i].need[0])); setTimeout(show, N.reduced() ? 0 : 1100); } }
else { root.setAttribute('data-expect', key(it, left[0])); status.innerHTML = N.fmt('Good! ' + left.length + ' more to find.'); status.className = 'status good'; } }
if (cfg.prompt) root.appendChild(h('p', {class:'lead', html:N.fmt(cfg.prompt)}));
root.append(line, prog, status); show(); return root; }; }
N.widgets.punctap = wordtap('cap');
N.widgets.spotfix = wordtap('fix');

/* ---------- SENTBUILD: tap word tiles in order to build a sentence ---------- */
N.widgets.sentbuild = function(cfg, done){
var items = cfg.items, i = 0, root = h('div', {class:'widget eng sentbuild'}), built = h('div', {class:'engsent built'}), tray = h('div', {class:'engtray'}), status = h('div', {class:'status', 'aria-live':'polite'}), prog = h('div', {class:'readout'}), at = 0;
function show(){ var it = items[i]; at = 0; built.innerHTML = ''; tray.innerHTML = ''; status.textContent = it.say || 'Tap the words in order.'; status.className = 'status';
N.shuffle(it.words.concat(it.extra || []), N.hash(it.words.join(' '))).forEach(function(w){ var b = h('button', {class:'tile engtile', type:'button', 'data-w':w}, w);
b.addEventListener('click', function(){ if (i >= items.length || b.disabled) return; var it2 = items[i], want = it2.words[at];
if (w === want){ b.disabled = true; b.classList.add('locked'); built.appendChild(h('span', {class:'bw appear'}, w)); N.sfx.pop(); at++;
if (at >= it2.words.length){ good(status, it2.why || it2.words.join(' ')); i++; if (i >= items.length) finish(root, done, prog, 'Sentences built!'); else { root.setAttribute('data-expect', items[i].words[0]); setTimeout(show, N.reduced() ? 0 : 1300); } }
else root.setAttribute('data-expect', it2.words[at]); }
else nope(b, status, it2.hint || 'Read what you have so far. Which word makes sense next?'); }); tray.appendChild(b); });
root.setAttribute('data-expect', it.words[0]); prog.textContent = 'Sentence ' + (i + 1) + ' of ' + items.length; }
if (cfg.prompt) root.appendChild(h('p', {class:'lead', html:N.fmt(cfg.prompt)}));
root.append(built, tray, prog, status); show(); return root; };

/* ---------- READER: original passage + Retrieve / Infer / Vocabulary questions (passage stays visible) ---------- */
var SK = {retrieve:['🔍', 'Retrieve', 'The answer is right there in the text.'], infer:['🕵️', 'Infer', 'Use clues in the text — and explain how you know.'], vocab:['📖', 'Vocabulary', 'Work out what the word means here.'], predict:['🔮', 'Predict', 'Use what you know to guess what happens next.'], summarise:['🧩', 'Summarise', 'Pick the main idea, not a tiny detail.'], grammar:['✏️', 'Grammar', 'Use today’s rule.'], spell:['🔤', 'Spelling', 'Use today’s spelling rule.']};
N.widgets.reader = function(cfg, done){
var root = h('div', {class:'widget eng reader'}), qs = cfg.qs, i = 0;
var gl = cfg.glossary || {}, tip = h('div', {class:'gloss', hidden:true, 'aria-live':'polite'});
var paper = h('article', {class:'passage', 'aria-label':'Reading passage: ' + (cfg.ptitle || '')});
var rd = null, reading = false;
if (N.canSpeak){ rd = h('button', {class:'btn readbig', type:'button', 'aria-label':'Read the story to me'}, '🔊 Read it to me'); paper.appendChild(rd); }
if (cfg.ptitle) paper.appendChild(h('h3', {}, cfg.ptitle));
var paras = [];
cfg.paras.forEach(function(p, k){ var el = h('p', {'data-n':k + 1}); var html = N.fmt(p);
Object.keys(gl).forEach(function(wd){ html = html.replace(new RegExp('\\b(' + wd + ')\\b'), '<button type="button" class="gw" data-g="' + wd + '">$1</button>'); });
el.innerHTML = html; wrapWords(el); paper.appendChild(el); paras.push(el); });
function wrapWords(el){ var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), list = [], n; while ((n = walker.nextNode())) list.push(n);
list.forEach(function(t){ var parts = t.textContent.split(/(\s+)/), frag = document.createDocumentFragment(); parts.forEach(function(x){ if (!x) return; if (/^\s+$/.test(x)) frag.appendChild(document.createTextNode(x)); else { var sp = document.createElement('span'); sp.className = 'w'; sp.textContent = x; frag.appendChild(sp); } }); t.parentNode.replaceChild(frag, t); }); }
paper.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('.gw'); if (!b) return; tip.hidden = false; tip.innerHTML = N.fmt('📖 **' + b.dataset.g + '** — ' + gl[b.dataset.g]); N.sfx.pop(); });
function clearHL(){ paper.querySelectorAll('.w.on').forEach(function(x){ x.classList.remove('on'); }); }
function stopRead(){ reading = false; N.hush(); clearHL(); if (rd){ rd.textContent = '🔊 Read it to me'; rd.classList.remove('playing'); } }
function readPara(k){ if (!reading || k >= paras.length){ stopRead(); return; }
var words = paras[k].querySelectorAll('.w'), text = Array.prototype.map.call(words, function(w){ return w.textContent; }).join(' '), starts = [], pos = 0;
Array.prototype.forEach.call(words, function(w){ starts.push(pos); pos += w.textContent.length + 1; });
N.speak(text, {force:true, onboundary:function(ev){ if (ev.name && ev.name !== 'word') return; var ci = ev.charIndex, j = 0; while (j + 1 < starts.length && starts[j + 1] <= ci) j++; clearHL(); if (words[j]) words[j].classList.add('on'); },
onend:function(){ clearHL(); if (reading) setTimeout(function(){ readPara(k + 1); }, 250); }}); }
if (rd) rd.addEventListener('click', function(){ if (reading){ stopRead(); return; } reading = true; rd.textContent = '⏹ Stop reading'; rd.classList.add('playing'); readPara(0); });
var qbox = h('div', {class:'qpanel'}), chip = h('div', {class:'skill'}), qt = h('div', {class:'qtext'}), opts = h('div', {class:'choices long'}), status = h('div', {class:'status', 'aria-live':'polite'}), prog = h('div', {class:'readout'});
qbox.append(chip, qt, opts, prog, status);
function show(){ var q = qs[i], sk = SK[q.skill] || SK.retrieve; chip.className = 'skill ' + (q.skill || 'retrieve'); chip.textContent = sk[0] + ' ' + sk[1] + ' — ' + sk[2]; qt.innerHTML = N.fmt(q.q); opts.innerHTML = '';
N.shuffle(q.choices, N.hash(q.q)).forEach(function(c){ var b = h('button', {class:'choice', type:'button', 'data-opt':c, html:N.fmt(c)});
b.addEventListener('click', function(){ if (i >= qs.length || b.disabled) return; var q2 = qs[i];
if (c === q2.ans){ b.classList.add('right'); good(status, q2.why); i++; Array.prototype.forEach.call(opts.children, function(x){ x.disabled = true; });
if (i >= qs.length) finish(root, done, prog, 'Reading detective: case closed! 🕵️'); else { root.setAttribute('data-expect', qs[i].ans); setTimeout(show, N.reduced() ? 0 : 1100); } }
else { b.classList.add('wrong'); b.disabled = true; nope(null, status, q2.hint || 'Look back at the passage.'); if (q2.para){ var pe = paper.querySelector('p[data-n="' + q2.para + '"]'); if (pe){ pe.classList.add('look'); setTimeout(function(){ pe.classList.remove('look'); }, 2200); } } } });
opts.appendChild(b); });
root.setAttribute('data-expect', q.ans); prog.textContent = 'Question ' + (i + 1) + ' of ' + qs.length; pop(qbox, true); }
root.append(h('div', {class:'readgrid'}, h('div', {}, paper, tip), qbox)); show(); return root; };

/* ---------- English lessons: bigger text + one question card at a time ---------- */
var LD = null; try { LD = JSON.parse(document.getElementById('lesson-data').textContent); } catch (e) {}
if (LD && LD.subject === 'English'){
document.documentElement.setAttribute('data-subject', 'English');
if (LD.year <= 4) (function(){
var fresh = {}, busy = false;
function sync(){ busy = true; document.querySelectorAll('.stage').forEach(function(sec){ var qs = Array.prototype.slice.call(sec.querySelectorAll('.card.q')); if (!qs.length) return;
var k = qs.findIndex(function(c){ return !c.classList.contains('done'); });
qs.forEach(function(c, i){ var show = k < 0 ? i === qs.length - 1 : (i === k || fresh[c.id]); c.classList.toggle('later', !show); }); }); busy = false; }
function watch(){ var app = document.getElementById('app'); if (!app || !app.querySelector('.card.q')){ setTimeout(watch, 60); return; }
sync(); new MutationObserver(function(ms){ if (busy) return; var hit = false; ms.forEach(function(m){ var c = m.target; if (m.attributeName === 'class' && c.classList && c.classList.contains('q') && c.classList.contains('done') && !c.dataset.seen){ c.dataset.seen = '1'; fresh[c.id] = 1; hit = true;
setTimeout(function(){ delete fresh[c.id]; sync(); }, N.reduced() ? 0 : 2200); } }); if (hit) sync(); }).observe(app, {attributes:true, subtree:true, attributeFilter:['class']}); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else setTimeout(watch, 0);
})();
}
})();
