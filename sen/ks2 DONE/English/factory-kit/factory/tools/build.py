#!/usr/bin/env python3
"""NOVA Kids v2 build: lesson JSON + shared template -> standalone HTML.
Usage: python3 tools/build.py lessons/Y3-L001.json [...]   (writes out/NOVA-Y3-L001.html)
       python3 tools/build.py --template                    (rebuild src/template.html from pilot parts)
Validates every question's maths before writing (fails loudly)."""
import json, re, sys, os, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')

PATCHES = [  # (find, replace) applied to the frozen pilot engine; each must match exactly once
 # subject label (Maths default, English lessons set "subject":"English")
 ("'Jeff Smarticus, your maths teacher'", "'Jeff Smarticus, your ' + ((window.NOVA_SUBJ = window.NOVA_SUBJ || (function(){ try { return JSON.parse(document.getElementById('lesson-data').textContent).subject; } catch (e) { return ''; } })()) === 'English' ? 'English' : 'maths') + ' teacher'"),
 ("'NOVA Primary · KS2 Maths · Year ' + L.year", "'NOVA Primary · KS2 ' + (L.subject || 'Maths') + ' · Year ' + L.year"),
 ("'NOVA Primary Maths · ' + L.id", "'NOVA Primary ' + (L.subject || 'Maths') + ' · ' + L.id"),
 # squishy bunny instead of the orange Pip ball
 ("S('circle', {cx:0, cy:-20, r:17, fill:'#ff9a3d', stroke:'#fff', 'stroke-width':2}, b);",
  "S('ellipse', {cx:-9, cy:-38, rx:6, ry:11, fill:'#ff8fc8', stroke:'#fff', 'stroke-width':2}, b); S('ellipse', {cx:9, cy:-38, rx:6, ry:11, fill:'#ff8fc8', stroke:'#fff', 'stroke-width':2}, b); S('ellipse', {cx:0, cy:-20, rx:19, ry:17, fill:'#ff8fc8', stroke:'#fff', 'stroke-width':2.5}, b); S('ellipse', {cx:-11, cy:-15, rx:4, ry:2.5, fill:'#ff4f8f', opacity:.6}, b); S('ellipse', {cx:11, cy:-15, rx:4, ry:2.5, fill:'#ff4f8f', opacity:.6}, b);"),
 ("S('path', {d:'M0 -37 q3 -8 8 -9', stroke:'#ffd34d', 'stroke-width':3, fill:'none', 'stroke-linecap':'round'}, b);", ""),
 # toy-box ones / tens / hundreds on the place-value mat
 ("else S('rect', {width:22, height:22, rx:3, fill:'rgba(255,226,122,.3)', stroke:c, 'stroke-width':2.5}, g);",
  "else if (cfg.toy) N.toy(cfg.toy, g, 11, 11, 12, i); else S('rect', {width:22, height:22, rx:3, fill:'rgba(255,226,122,.3)', stroke:c, 'stroke-width':2.5}, g);"),
 ("for (var m = 1; m < 10; m++) S('line', {x1:0, y1:m*10, x2:14, y2:m*10, stroke:c, 'stroke-width':.9, opacity:.7}, g); }",
  "for (var m = 1; m < 10; m++) S('line', {x1:0, y1:m*10, x2:14, y2:m*10, stroke:c, 'stroke-width':.9, opacity:.7}, g); if (cfg.toy) for (var m2 = 0; m2 < 10; m2++) N.toy(cfg.toy, g, 7, 5 + m2*10, 4.2, m2); }"),
 ("if (k === 'h'){ S('rect', {width:64, height:64, rx:3, fill:'rgba(255,159,207,.22)'",
  "if (k === 'h'){ S('rect', {width:64, height:64, rx:3, fill:cfg.toy ? 'rgba(255,159,207,.55)' : 'rgba(255,159,207,.22)'"),
 ("for (var j = 1; j < 10; j++){ S('line', {x1:j*6.4, y1:0, x2:j*6.4, y2:64, stroke:c, 'stroke-width':.8, opacity:.6}, g); S('line', {x1:0, y1:j*6.4, x2:64, y2:j*6.4, stroke:c, 'stroke-width':.8, opacity:.6}, g); } }",
  "for (var j = 1; j < 10; j++){ S('line', {x1:j*6.4, y1:0, x2:j*6.4, y2:64, stroke:c, 'stroke-width':.8, opacity:.6}, g); S('line', {x1:0, y1:j*6.4, x2:64, y2:j*6.4, stroke:c, 'stroke-width':.8, opacity:.6}, g); } if (cfg.toy) N.toyDots(g, cfg.toy, 64); }"),
 # Jeff pops up with a kind, silly line on every answer
 ("if (ok){ var stars = tries === 1 ? 3 : tries <= 3 ? 2 : 1; N.sfx.good();",
  "if (N.react) N.react(ok); if (ok){ var stars = tries === 1 ? 3 : tries <= 3 ? 2 : 1; N.sfx.good();"),
 # sweets and cookies in the confetti
 ("p.animationDuration = (1.3 + Math.random()) + 's'; box.appendChild(p); }",
  "p.animationDuration = (1.3 + Math.random()) + 's'; if (i % 4 === 0){ p.className = 'em'; p.textContent = ['🍬','🍪','⭐','🧸','🍩'][i % 5]; } box.appendChild(p); }"),
 ("p.style.animationDuration = (1.3 + Math.random()) + 's'; box.appendChild(p); }",
  "p.style.animationDuration = (1.3 + Math.random()) + 's'; if (i % 4 === 0){ p.className = 'em'; p.textContent = ['🍬','🍪','⭐','🧸','🍩'][i % 5]; } box.appendChild(p); }"),
 # Jeff lines can be a list of short bubbles
 ("function jeffSays(text, mood){ var j = h('div', {class:'jeff', role:'img', 'aria-label':'Jeff Smarticus'}); var b = h('div', {class:'bubble', html:N.fmt(text)});",
  "function jeffSays(text, mood){ var j = h('div', {class:'jeff', role:'img', 'aria-label':'Jeff Smarticus'}); var b = Array.isArray(text) ? h('div', {class:'bubbles'}, text.map(function(t){ return h('div', {class:'bubble', html:N.fmt(t)}); })) : h('div', {class:'bubble', html:N.fmt(text)}); if (Array.isArray(text)) text = text.join(' ');"),
 # questions can show a toy picture
 ("var body = h('div'); card.appendChild(body);",
  "if (q.pic) card.appendChild(N.toyPic(q.pic)); var body = h('div'); card.appendChild(body);"),
 # lesson chooses its toy set
 ("var L = JSON.parse(document.getElementById('lesson-data').textContent);",
  "var L = JSON.parse(document.getElementById('lesson-data').textContent); N.TOY = L.objects || 'cookies';"),
 # place-value widget + build questions use the lesson's toy set
 ("N.scenes.base10(svg, {digits:true})", "N.scenes.base10(svg, {digits:true, toy:N.TOY})"),
 # machine explains which digits really changed (handles crossing a ten/hundred and ones rules)
 ("'**. Only the ' + which + ' digit changed'", "'**. ' + N.changed(a, r).replace(/\\.$/, '')"),
]
APP_MARK = "(function(){\n'use strict';\nvar N = window.NOVA, h = N.h;\nvar L = JSON.parse"

def engine(skin='younger'):
    e = open(os.path.join(SRC, 'pilot-engine.js'), encoding='utf-8').read()
    hits = 0
    for f, r in PATCHES:
        c = e.count(f)
        if c == 0: continue  # optional variants (e.g. confetti spelling) — checked below
        if c > 1: raise SystemExit('patch matched %d times: %s' % (c, f[:60]))
        e = e.replace(f, r); hits += 1
    if hits < len(PATCHES) - 1: raise SystemExit('engine patches failed: %d/%d applied' % (hits, len(PATCHES)))
    i = e.find(APP_MARK)
    if i < 0: raise SystemExit('app marker not found')
    tb = open(os.path.join(SRC, 'toybox.js'), encoding='utf-8').read()
    if os.path.exists(os.path.join(SRC, 'toybox2.js')): tb += '\n' + open(os.path.join(SRC, 'toybox2.js'), encoding='utf-8').read()
    if os.path.exists(os.path.join(SRC, 'toybox3.js')): tb += '\n' + open(os.path.join(SRC, 'toybox3.js'), encoding='utf-8').read()
    if os.path.exists(os.path.join(SRC, 'toybox4.js')): tb += '\n' + open(os.path.join(SRC, 'toybox4.js'), encoding='utf-8').read()
    if os.path.exists(os.path.join(SRC, 'toybox5.js')): tb += '\n' + open(os.path.join(SRC, 'toybox5.js'), encoding='utf-8').read()
    if skin == 'older':
        tb += '\n' + open(os.path.join(SRC, 'older.js'), encoding='utf-8').read()
        e, nb = re.subn(r"function stickerSVG\(emoji, label, n\)\{.*?return s; \}", lambda m: BADGE_FN, e, count=1, flags=re.S)
        if nb != 1: raise SystemExit('badge patch failed')
        for f, r in OLDER_PATCHES:
            if f not in e: raise SystemExit('older patch missing: ' + f[:60])
            e = e.replace(f, r)
        i = e.find(APP_MARK)
    return e[:i] + tb + '\n' + e[i:]

BADGE_FN = """function stickerSVG(emoji, label, n){ var s = N.s('svg', {viewBox:'0 0 160 160', role:'img', 'aria-label':'Badge: ' + label});
var pts = []; for (var i = 0; i < 6; i++){ var a = Math.PI / 6 + i * Math.PI / 3; pts.push((80 + Math.cos(a) * 74).toFixed(1) + ',' + (80 + Math.sin(a) * 74).toFixed(1)); }
var gid = 'bg' + n + Math.floor(Math.random() * 1e6), d = N.s('defs', {}, s), lg = N.s('linearGradient', {id:gid, x1:0, y1:0, x2:1, y2:1}, d); N.s('stop', {offset:0, 'stop-color':'#22d3ee'}, lg); N.s('stop', {offset:1, 'stop-color':'#7c3aed'}, lg);
N.s('polygon', {points:pts.join(' '), fill:'url(#' + gid + ')', stroke:'#0b1020', 'stroke-width':4}, s); N.s('circle', {cx:80, cy:76, r:44, fill:'#0b1020', stroke:'#a3e635', 'stroke-width':4}, s);
N.s('text', {x:80, y:90, 'text-anchor':'middle', 'font-size':38, text:emoji}, s); N.s('rect', {x:42, y:118, width:76, height:22, rx:11, fill:'#a3e635'}, s); N.s('text', {x:80, y:134, 'text-anchor':'middle', 'font-size':13, 'font-weight':900, fill:'#0b1020', text:'LVL ' + n}, s); return s; }"""
OLDER_PATCHES = [
 ("starPill.textContent = '⭐ ' + stars;", "starPill.textContent = '⚡ ' + (stars * 10) + ' XP'; starPill.setAttribute('aria-label', (stars * 10) + ' XP');"),
 ("'Sticker earned!'", "'Badge unlocked!'"),
 ("'Jeff is proud of you. Your sticker is saved in your sticker book on this device.'", "'+' + (starPill.textContent.replace(/[^0-9]/g, '') || '0') + ' XP banked. Badge saved to your trophy wall on this device.'"),
 ("'Your sticker is waiting'", "'Badge locked 🔒'"),
 ("'Finish the exit checks to earn it'", "'Clear the final check to unlock it'"),
 ("'aria-label':'Your sticker book'", "'aria-label':'Your trophy wall'"),
 ("['🍬','🍪','⭐','🧸','🍩']", "['⚽','🎮','💎','🏆','⚡']"),
 ("'👪 Grown-up notes'", "'👪 Parent notes'"),
]
def template(skin='younger'):
    css = open(os.path.join(SRC, 'pilot.css'), encoding='utf-8').read()
    for k, v in json.load(open(os.path.join(SRC, 'assets.json'))).items(): css = css.replace(k, v)
    css += '\n' + open(os.path.join(SRC, 'bright.css'), encoding='utf-8').read()
    if skin == 'older': css += '\n' + open(os.path.join(SRC, 'older.css'), encoding='utf-8').read()
    if os.path.exists(os.path.join(SRC, 'english.css')): css += '\n' + open(os.path.join(SRC, 'english.css'), encoding='utf-8').read()
    t = ('<!DOCTYPE html>\n<html lang="en-GB" data-skin="' + skin + '">\n<head>\n<meta charset="utf-8">\n'
         '<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="description" content="{{DESC}}">\n'
         '<meta name="generator" content="NOVA Kids factory v2">\n<title>{{TITLE}}</title>\n<style>' + css + '</style>\n</head>\n<body>\n<div id="app"></div>\n'
         '<noscript><p style="padding:20px">This lesson needs JavaScript switched on.</p></noscript>\n'
         '<script type="application/json" id="lesson-data">{{JSON}}</script>\n<script>\n' + engine(skin) + '\n</script>\n</body>\n</html>\n')
    open(os.path.join(SRC, 'template.html' if skin == 'younger' else 'template-%s.html' % skin), 'w', encoding='utf-8').write(t)
    return t

QTYPES = {'mcq', 'input', 'order', 'sort', 'build', 'shade', 'compare'}
def ev(expr):
    expr = str(expr).replace('−', '-').replace('×', '*').replace('÷', '/')
    if not re.fullmatch(r'[\d+\-*/(). ]+', expr): raise ValueError('bad verify ' + expr)
    v = eval(expr); return int(v) if float(v).is_integer() else v

def _wc(t): return len(re.findall(r"[A-Za-z0-9’']+", re.sub(r'\*\*', '', str(t))))
def _sents(t): return len(re.findall(r'[.!?…](?:[”"’)]*)(?:\s|$)', re.sub(r'\*\*', '', str(t)).strip()))
def english_limits(L):
    """Reading-load rules for KS2 English. Y3/Y4 = light load (passages 80-120 words, paragraphs <=30 words,
    Jeff/board lines one short sentence, widget intros <=12 words, one question card at a time).
    Y5/Y6 = fuller load the user approved (passages 150-250 words only)."""
    e = []
    if L['year'] >= 5:
        for s in L['stages']:
            for b in s['blocks']:
                if b.get('widget') == 'reader':
                    n = sum(_wc(p) for p in b['paras'])
                    if not 150 <= n <= 250: e.append('%s passage %d words (limit 150-250)' % (b['id'], n))
        return e
    lo, hi, pmax = 80, 120, 30
    for s in L['stages']:
        for j in s['jeff']:
            if _sents(j) > 1 or _wc(j) > 14: e.append('stage %s Jeff line too long: %s' % (s['key'], j))
        for b in s['blocks']:
            if b.get('jeff') and (_sents(b['jeff']) > 1 or _wc(b['jeff']) > 14): e.append('%s jeff line too long' % b.get('id'))
            if b.get('intro') and _wc(b['intro']) > 12: e.append('%s intro over 12 words' % b.get('id'))
            if b.get('widget') == 'reader':
                n = sum(_wc(p) for p in b['paras'])
                if not lo <= n <= hi: e.append('%s passage %d words (limit %d-%d)' % (b['id'], n, lo, hi))
                for p in b['paras']:
                    if _wc(p) > pmax: e.append('%s paragraph over %d words' % (b['id'], pmax))
            if b['type'] == 'board':
                for c in b['concepts']:
                    for bt in c['beats']:
                        if _sents(bt['say']) > 1 or _wc(bt['say']) > (16 if L['year'] <= 4 else 22): e.append('board line too long: ' + bt['say'])
    return e

def validate(L):
    errs = []
    keys = [s['key'] for s in L['stages']]
    if keys != ['start', 'learn', 'examples', 'practice', 'exit']: errs.append('stages must be start..exit, got %s' % keys)
    ids = set(); tracked = 0
    for s in L['stages']:
        if not s.get('blocks'): errs.append('empty stage ' + s['key'])
        for b in s['blocks']:
            t = b['type']
            if t in QTYPES:
                b['_block'] = 'q'; b['q'] = t
            if 'id' in b:
                if b['id'] in ids: errs.append('duplicate id ' + b['id'])
                ids.add(b['id'])
            if t in ('board', 'widget', 'activity', 'explain') or t in QTYPES: tracked += 1
            if t in QTYPES:
                for k in ('prompt', 'hint'):
                    if not b.get(k): errs.append('%s missing %s' % (b['id'], k))
                if 'answer' not in b and t not in ('sort', 'build', 'shade'): errs.append(b['id'] + ' no answer')
            if t == 'mcq':
                if str(b['answer']) not in [str(c) for c in b['choices']]: errs.append('%s answer %r not in choices' % (b['id'], b['answer']))
                if len(set(map(str, b['choices']))) != len(b['choices']): errs.append(b['id'] + ' duplicate choices')
            if t == 'order':
                if sorted(map(str, b['items'])) != sorted(map(str, b['answer'])): errs.append(b['id'] + ' order items/answer mismatch')
                if b.get('ascending') is not None:
                    nums = [float(str(x).replace(',', '')) for x in b['answer']]
                    if nums != sorted(nums, reverse=not b['ascending']): errs.append(b['id'] + ' order answer not sorted')
            if t == 'compare':
                a, c = b['a'], b['b']; want = '>' if a > c else '<' if a < c else '='
                if b['answer'] != want: errs.append('%s compare wrong: %s %s %s' % (b['id'], a, b['answer'], c))
            if t == 'sort':
                bins = {x['id'] for x in b['bins']}
                for tl in b['tiles']:
                    if tl['bin'] not in bins: errs.append(b['id'] + ' tile bin missing')
                    if 'check' in tl and ev(tl['check']) != True: errs.append('%s tile %s fails check' % (b['id'], tl['text']))
            if 'verify' in b:
                v = b['verify']
                if isinstance(v, list): got, want = ev(v[0]), v[1]
                else: got, want = ev(v), b['answer']
                if str(got) != str(want).replace(',', ''): errs.append('%s verify %s=%s but answer %s' % (b.get('id'), v, got, want))
            if t == 'board':
                for c in b['concepts']:
                    for bt in c['beats']:
                        if 'verify' in bt and str(ev(bt['verify'][0])) != str(bt['verify'][1]): errs.append('board %s verify %s' % (c['title'], bt['verify']))
                        p = bt.get('predict')
                        if p and str(p['answer']) not in [str(x) for x in p['choices']]: errs.append('predict answer missing in ' + c['title'])
                        if p and 'verify' in p and str(ev(p['verify'])) != str(p['answer']): errs.append('predict verify %s' % p['verify'])
    if L.get('subject') == 'English': errs += english_limits(L)
    if tracked < 18: errs.append('only %d tracked items (premium bar is 18+)' % tracked)
    return errs, tracked

def build(path, tpl):
    L = json.load(open(path, encoding='utf-8'))
    if isinstance(tpl, dict):
        sk = L.get('skin', 'younger')
        if sk not in tpl: tpl[sk] = template(sk)
        tpl = tpl[sk]
    errs, tracked = validate(L)
    if errs: raise SystemExit('VALIDATION FAILED %s\n  ' % path + '\n  '.join(errs))
    js = json.dumps(L, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    eng = L.get('subject') == 'English'
    title = 'NOVA Primary %s — Y%d L%03d — %s' % ('English' if eng else 'Maths', L['year'], L['lesson'], L['title'])
    out = tpl.replace('{{TITLE}}', html.escape(title)).replace('{{DESC}}', html.escape(re.sub(r'\*\*', '', L.get('subtitle', '')))).replace('{{JSON}}', js)
    os.makedirs(os.path.join(ROOT, 'out'), exist_ok=True)
    op = os.path.join(ROOT, 'out', ('NOVA-ENG-Y%d-L%03d.html' if eng else 'NOVA-Y%d-L%03d.html') % (L['year'], L['lesson']))
    open(op, 'w', encoding='utf-8').write(out)
    print('built', os.path.basename(op), '%d KB' % (len(out.encode()) // 1024), 'tracked items:', tracked)
    return op

if __name__ == '__main__':
    tpl = {}
    for p in sys.argv[1:]:
        if p != '--template': build(p, tpl)
        else: template()
