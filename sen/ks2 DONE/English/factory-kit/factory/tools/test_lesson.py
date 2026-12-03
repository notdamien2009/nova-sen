#!/usr/bin/env python3
"""Headless Chrome QA: load, no console errors, every stage navigable, every board stepped,
every widget/question driven (one wrong try then the right answer), progress reaches 100%."""
import sys, json, re, os
from playwright.sync_api import sync_playwright

def ct(el):
    """visible text of a choice, with stacked fractions read back as a/b"""
    return el.evaluate("e => { const c = e.cloneNode(true); c.querySelectorAll('.frac').forEach(f => { const s = f.querySelectorAll('span'); f.replaceWith(s.length >= 2 ? s[0].textContent + '/' + s[1].textContent : f.textContent); }); return c.innerText.trim(); }")

def strip(s): return re.sub(r'\*\*', '', str(s)).strip()

def run(page, path, shot=None):
    errs = []
    page.on('console', lambda m: errs.append('console.%s: %s' % (m.type, m.text)) if m.type in ('error', 'warning') else None)
    page.on('pageerror', lambda e: errs.append('pageerror: %s' % e))
    page.goto('file://' + os.path.abspath(path))
    page.wait_for_selector('.stagebtn')
    L = page.evaluate('NOVA.lesson.data')
    res = {'id': L['id'], 'title': L['title'], 'stages': 0, 'q_ok': 0, 'q_total': 0, 'wrong_rejected': 0, 'boards': 0, 'widgets': 0, 'problems': []}
    tabs = page.query_selector_all('.stagebtn'); assert len(tabs) == 5, 'tabs %d' % len(tabs)
    for si, st in enumerate(L['stages']):
        tabs[si].click(); page.wait_for_timeout(80)
        sec = page.query_selector('#stage-' + st['key'])
        if not sec or 'active' not in (sec.get_attribute('class') or ''): res['problems'].append('stage %s not active' % st['key']); continue
        res['stages'] += 1
        if si == 0 and shot: page.screenshot(path=shot + '-start.png', full_page=False)
        boards = sec.query_selector_all('.board')
        for bd in boards:
            bd.scroll_into_view_if_needed()
            for step in range(200):
                pred = bd.query_selector('.predict .choice:not([disabled])')
                if pred:
                    pred.click(); page.wait_for_timeout(30)
                    w = bd.query_selector('.predict .btn.green');
                    if w: w.click(); page.wait_for_timeout(30)
                    continue
                nxt = [b for b in bd.query_selector_all('.tbtn') if (b.inner_text() or '').startswith(('Next', 'Your turn'))][0]
                txt = nxt.inner_text()
                if txt.startswith('Your turn'): nxt.click(); break
                nxt.click(); page.wait_for_timeout(25)
            res['boards'] += 1
            if shot and st['key'] == 'learn' and res['boards'] == 1:
                bd.scroll_into_view_if_needed(); page.screenshot(path=shot + '-board.png')
        for b in st['blocks']:
            t = b['type']
            if t == 'activity':
                for d in page.query_selector_all('#stage-%s button[aria-label^="I did step"]' % st['key']):
                    if d.is_enabled(): d.click()
            if t == 'widget':
                res['widgets'] += 1; drive_widget(page, st['key'], b, res)
            if t == 'explain':
                for d in page.query_selector_all('#stage-%s .btn.green' % st['key']):
                    if 'explained it' in d.inner_text() and d.is_enabled(): d.click()
                for d in page.query_selector_all('#stage-%s .btn.purple' % st['key']):
                    if d.is_enabled(): d.click()
            if b.get('_block') == 'q':
                res['q_total'] += 1; answer_q(page, b, res)
        if shot and st['key'] == 'practice':
            c = page.query_selector('#stage-practice .card.q:not(.later)'); 
            if c: c.scroll_into_view_if_needed(); page.screenshot(path=shot + '-practice.png')
    page.wait_for_timeout(300)
    cnt = page.inner_text('.meter .pill')
    res['progress'] = cnt
    res['missing'] = page.evaluate("(()=>{var p=JSON.parse(localStorage.getItem('nova.progress.'+NOVA.lesson.data.id)||'{}').done||{};return Array.from(document.querySelectorAll('.stage')).length && Object.keys(p).length})()")
    m = re.match(r'(\d+)/(\d+)', cnt)
    if not m or m.group(1) != m.group(2): res['problems'].append('progress not complete: ' + cnt)
    if not page.query_selector('.sticker svg'): res['problems'].append('sticker not earned')
    elif shot:
        page.query_selector('.sticker').scroll_into_view_if_needed(); page.screenshot(path=shot + '-sticker.png')
    res['errors'] = [e for e in errs if 'favicon' not in e]
    if res['errors']: res['problems'] += res['errors']
    res['pass'] = not res['problems']
    return res

def answer_q(page, b, res):
    card = page.query_selector('#q-' + b['id'])
    card.scroll_into_view_if_needed()
    t = b['type']
    if t == 'mcq':
        btns = card.query_selector_all('.choice')
        wrong = [x for x in btns if ct(x) != strip(b['answer'])]
        if wrong:
            wrong[0].click(); page.wait_for_timeout(20)
            if 'done' in card.get_attribute('class'): res['problems'].append(b['id'] + ' accepted a wrong answer')
            else: res['wrong_rejected'] += 1
        right = [x for x in btns if ct(x) == strip(b['answer'])]
        if len(right) != 1: res['problems'].append('%s right choice count %d' % (b['id'], len(right))); return
        right[0].click()
    elif t == 'compare':
        btns = card.query_selector_all('.choice.sign')
        w = [x for x in btns if ct(x) != b['answer']][0]; w.click(); page.wait_for_timeout(20)
        if 'done' in card.get_attribute('class'): res['problems'].append(b['id'] + ' accepted wrong sign')
        else: res['wrong_rejected'] += 1
        [x for x in btns if ct(x) == b['answer']][0].click()
    elif t == 'input':
        inp = card.query_selector('input'); btn = card.query_selector('.ans .btn')
        inp.fill('9999'); btn.click(); page.wait_for_timeout(20)
        if 'done' in card.get_attribute('class'): res['problems'].append(b['id'] + ' accepted 9999')
        else: res['wrong_rejected'] += 1
        a = b['answer'][0] if isinstance(b['answer'], list) else b['answer']
        page.wait_for_timeout(60); inp.fill(str(a)); btn.click(); page.wait_for_timeout(60)
    elif t == 'order':
        for i, a in enumerate(b['answer']):
            tile = [x for x in card.query_selector_all('.tray .tile') if x.get_attribute('data-v') == str(a)][0]
            tile.click(); card.query_selector_all('.slot')[i].click(); page.wait_for_timeout(10)
        card.query_selector('.dnd .btn:not(.ghost)').click()
    elif t == 'sort':
        for tl in b['tiles']:
            tile = [x for x in card.query_selector_all('.tray .tile') if x.get_attribute('data-v') == str(tl['text'])][0]
            tile.click(); card.query_selector('.slot[data-bin="%s"]' % tl['bin']).click()
        card.query_selector('.dnd .btn').click()
    elif t == 'build':
        tgt = b['target']
        for k, n in (('h', tgt // 100), ('t', tgt // 10 % 10), ('o', tgt % 10)):
            for _ in range(n): [x for x in card.query_selector_all('.tray .tile') if x.get_attribute('data-k') == k][0].click(); page.wait_for_timeout(5)
        page.wait_for_timeout(300)
        [x for x in card.query_selector_all('.btn') if 'Check' in x.inner_text()][0].click()
    page.wait_for_timeout(30)
    if 'done' in (card.get_attribute('class') or ''):
        stars = card.query_selector('.stars').inner_text()
        if '⭐' in stars: res['q_ok'] += 1
        else: res['problems'].append(b['id'] + ' finished without stars')
    else: res['problems'].append(b['id'] + ' not marked done after right answer')

def drive_widget(page, sk, b, res):
    w = b['widget']; sel = '#stage-%s' % sk
    cards = page.query_selector_all(sel + ' .card')
    card = [c for c in cards if c.query_selector('h2') and c.query_selector('h2').inner_text() == b['title']][0]
    card.scroll_into_view_if_needed()
    if w == 'toyjars':
        btn = card.query_selector('.btn.big-toy')
        for _ in range(b.get('size', 4) * b.get('groups', 4)): btn.click()
    elif w == 'toybuild':
        for tgt in b['targets']:
            page.wait_for_timeout(200)
            for k, n in (('h', tgt // 100), ('t', tgt // 10 % 10), ('o', tgt % 10)):
                for _ in range(n): card.query_selector('.jbtn.pv-' + k).click()
            page.wait_for_timeout(500)
    elif w == 'muncher':
        for i, (a, c) in enumerate(b['pairs'][:b.get('need', len(b['pairs']))]):
            ans = '>' if a > c else '<' if a < c else '='
            [x for x in card.query_selector_all('.choice.sign') if ct(x) == ans][0].click(); page.wait_for_timeout(40)
            nx = card.query_selector('.btn.green:not([hidden])')
            if nx: nx.click(); page.wait_for_timeout(30)
    elif w == 'lineorder':
        for _ in b['nums']: card.query_selector('.btn.orange').click(); page.wait_for_timeout(60)
    elif w == 'wordbuild':
        import importlib
        for it in b['items']:
            page.wait_for_timeout(250)
            parts = page.evaluate('n => NOVA.wordParts(n)', it['n'])
            for p in parts:
                c = [x for x in card.query_selector_all('.tray .tile') if ct(x) == p and x.is_enabled()][0]; c.click()
            page.wait_for_timeout(300)
    elif w == 'nearest':
        for n in b['items']:
            page.wait_for_timeout(350); to = b.get('to', 100); lo = n // to * to; right = lo if n - lo < lo + to - n else lo + to
            [x for x in card.query_selector_all('.choice') if ct(x) == str(right) and x.is_enabled()][0].click()
        page.wait_for_timeout(300)
    elif w == 'numberline':
        for j in card.query_selector_all('.jbtn')[:2]:
            j.click(); page.wait_for_timeout(50); card.query_selector('.btn.green').click(); page.wait_for_timeout(450)
    elif w == 'machine':
        card.query_selector('.btn.orange').click(); page.wait_for_timeout(60)
    elif w == 'reveal':
        for r in card.query_selector_all('.reveal'): r.click()
    elif w == 'base10':
        tgt = b.get('target', 0)
        for k, n in (('h', tgt // 100), ('t', tgt // 10 % 10), ('o', tgt % 10)):
            for _ in range(n): [x for x in card.query_selector_all('.tray .tile') if x.get_attribute('data-k') == k][0].click(); page.wait_for_timeout(5)
        page.wait_for_timeout(300)
    elif w == 'columnpad':
        root = card.query_selector('.columnpad'); tested = False
        for _ in range(80):
            stt = root.get_attribute('data-state') or ''
            if stt == 'done': break
            if stt == 'next': card.query_selector('.btn.green').click(); page.wait_for_timeout(40); continue
            exp = root.get_attribute('data-expect') or ''
            if exp == 'X': card.query_selector('.btn.orange').click(); page.wait_for_timeout(60); continue
            if exp == '': page.wait_for_timeout(60); continue
            digs = card.query_selector_all('.digit')
            if not tested:
                digs[(int(exp) + 1) % 10].click(); page.wait_for_timeout(30); tested = True
                if (root.get_attribute('data-expect') or '') != exp: res['problems'].append('columnpad accepted wrong digit')
                else: res['wrong_rejected'] += 1
            digs[int(exp)].click(); page.wait_for_timeout(60)
        if (root.get_attribute('data-state') or '') != 'done': res['problems'].append('columnpad not finished')
    elif w in ('share', 'multrows', 'array'):
        for _ in range(20):
            bt = card.query_selector('.btn.green')
            if not bt or not bt.is_enabled(): break
            bt.click(); page.wait_for_timeout(40)
    elif w == 'pie':
        for sl in card.query_selector_all('.slice')[:b['target']]: sl.dispatch_event('click'); page.wait_for_timeout(20)
    elif w == 'measure':
        st_ = b.get('step', 1); big = b.get('big', st_ * 10); tgt = b['target']
        nb = tgt // big if big <= b['max'] else 0; rem = (tgt - nb * big) // st_
        for _ in range(nb): card.query_selector('button[data-d="%s"]' % big).click(); page.wait_for_timeout(15)
        for _ in range(rem): card.query_selector('button[data-d="%s"]' % st_).click(); page.wait_for_timeout(15)
    elif w == 'perim':
        for sd in card.query_selector_all('.sidehit'): sd.dispatch_event('click'); page.wait_for_timeout(30)
    elif w == 'coinshop':
        left = b['target']
        for c in sorted(b.get('coins', [1, 2, 5, 10, 20, 50, 100, 200]), reverse=True):
            while left >= c: card.query_selector('.cointray button[data-p="%d"]' % c).click(); left -= c; page.wait_for_timeout(15)
    elif w == 'combos':
        for c in card.query_selector_all('.combo'): c.click(); page.wait_for_timeout(10)
    elif w == 'fraction':
        card.query_selector_all('svg [role=button]')[b['target'] - 1].dispatch_event('click')
    elif w == 'clockset':
        root = card.query_selector('.clockset'); tg = int(root.get_attribute('data-target')); now = int(root.get_attribute('data-now'))
        d = (tg - now) % 720
        for dd, cnt in ((60, d // 60), (5, d % 60 // 5), (1, d % 5)):
            for _ in range(cnt): card.query_selector('button[data-d="%d"]' % dd).click(); page.wait_for_timeout(15)
        page.wait_for_timeout(100)
    elif w == 'classify':
        root = card.query_selector('.classify'); tested = False
        for _ in range(20):
            exp = root.get_attribute('data-expect') or ''
            if not exp: break
            opts = card.query_selector_all('button[data-opt]')
            if not tested:
                wr = [o for o in opts if o.get_attribute('data-opt') != exp][0]; wr.click(); page.wait_for_timeout(20); tested = True
                if (root.get_attribute('data-expect') or '') == exp: res['wrong_rejected'] += 1
                else: res['problems'].append('classify accepted wrong option')
            [o for o in opts if o.get_attribute('data-opt') == exp][0].click(); page.wait_for_timeout(40)
        if (root.get_attribute('data-state') or '') != 'done': res['problems'].append('classify not finished')
    elif w in ('gapfill', 'sentbuild', 'punctap', 'spotfix', 'reader'):
        cls = {'gapfill': '.gapfill', 'sentbuild': '.sentbuild', 'punctap': '.wordtap', 'spotfix': '.wordtap', 'reader': '.reader'}[w]
        root = card.query_selector(cls); tested = False
        for _ in range(80):
            exp = root.get_attribute('data-expect') or ''
            if not exp: break
            if w in ('gapfill', 'sentbuild'):
                opts = [o for o in card.query_selector_all('.engtile') if o.is_enabled()]; attr = 'data-w'
            elif w == 'reader':
                opts = [o for o in card.query_selector_all('button[data-opt]') if o.is_enabled()]; attr = 'data-opt'
            else:
                opts = [o for o in card.query_selector_all('button[data-k]') if o.is_enabled() and 'fixed' not in (o.get_attribute('class') or '')]; attr = 'data-k'
            if not tested:
                wr = [o for o in opts if o.get_attribute(attr) != exp]
                if wr:
                    wr[0].click(); page.wait_for_timeout(20); tested = True
                    if (root.get_attribute('data-expect') or '') == exp and (root.get_attribute('data-state') or '') != 'done': res['wrong_rejected'] += 1
                    else: res['problems'].append(w + ' accepted wrong option')
                    continue
            right = [o for o in opts if o.get_attribute(attr) == exp]
            if not right: res['problems'].append('%s: no button for expected %r' % (w, exp)); break
            right[0].click(); page.wait_for_timeout(30)
        if (root.get_attribute('data-state') or '') != 'done': res['problems'].append(w + ' not finished')
    elif w == 'turner':
        root = card.query_selector('.turner'); d = int(root.get_attribute('data-target')) - int(root.get_attribute('data-now'))
        for _ in range(abs(d) // 90): card.query_selector('button[data-d="%d"]' % (90 if d > 0 else -90)).click(); page.wait_for_timeout(30)
    elif w == 'barbuild':
        stp = b.get('step', 1)
        for i, v in enumerate(b['vals']):
            for _ in range(v // stp): card.query_selector('button[data-i="%d"][data-d="%d"]' % (i, stp)).click(); page.wait_for_timeout(10)
    elif w == 'shapetap':
        for t in card.query_selector_all('.tapdot'): t.dispatch_event('click'); page.wait_for_timeout(20)
    elif w == 'stepper':
        root = card.query_selector('.stepper')
        ds = sorted([int(x.get_attribute('data-d')) for x in card.query_selector_all('button[data-d]') if int(x.get_attribute('data-d')) > 0], reverse=True)
        for _ in range(400):
            d = int(root.get_attribute('data-target')) - int(root.get_attribute('data-now'))
            if d == 0: break
            st = next((x for x in ds if x <= abs(d)), ds[-1])
            card.query_selector('button[data-d="%d"]' % (st if d > 0 else -st)).click(); page.wait_for_timeout(8)
    elif w == 'hundredshade':
        root = card.query_selector('.hundredshade'); tg = int(root.get_attribute('data-target'))
        for _ in range(tg // 10): card.query_selector('button[data-act="col"]').click(); page.wait_for_timeout(10)
        for _ in range(tg % 10): card.query_selector('button[data-act="one"]').click(); page.wait_for_timeout(10)
    elif w == 'romanbuild':
        root = card.query_selector('.romanbuild')
        for _ in range(10):
            exp = root.get_attribute('data-expect') or ''
            if not exp: break
            for c in exp: card.query_selector('button[data-l="%s"]' % c).click(); page.wait_for_timeout(10)
            page.wait_for_timeout(60)
        if (root.get_attribute('data-state') or '') != 'done': res['problems'].append('romanbuild not finished')
    elif w == 'areacount':
        for t in card.query_selector_all('.sq'): t.dispatch_event('click'); page.wait_for_timeout(10)
    elif w == 'plot':
        root = card.query_selector('.plot')
        for _ in range(10):
            exp = root.get_attribute('data-expect') or ''
            if not exp: break
            card.query_selector('circle.gpt[data-xy="%s"]' % exp).dispatch_event('click'); page.wait_for_timeout(60)
        if (root.get_attribute('data-state') or '') != 'done': res['problems'].append('plot not finished')
    elif w == 'mirrorfill':
        for t in card.query_selector_all('.mcell[data-need="1"]'): t.dispatch_event('click'); page.wait_for_timeout(10)
    elif w == 'groups':
        for _ in range(b.get('groups', 4)): card.query_selector('.btn.green').click(); page.wait_for_timeout(30)
    page.wait_for_timeout(150)

if __name__ == '__main__':
    shots = os.environ.get('SHOTS', '').split(',')
    out = []
    with sync_playwright() as p:
        br = p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        for f in sys.argv[1:]:
            ctx = br.new_context(viewport={'width': 1280, 'height': 900})
            ctx.add_init_script("try{localStorage.setItem('nova.prefs', JSON.stringify({speech:false,sound:false,parent:true,rate:1,reduce:true}))}catch(e){}")
            page = ctx.new_page()
            lid = re.search(r'L(\d+)', os.path.basename(f)).group(1)
            shot = '/workspace/nova-kids/screenshots-review/Y' + re.search(r'Y(\d)', os.path.basename(f)).group(1) + ('-ENG' if '-ENG-' in os.path.basename(f) else '') + '-L' + lid if lid in shots else None
            try: r = run(page, f, shot)
            except Exception as e: r = {'file': f, 'pass': False, 'problems': ['EXCEPTION ' + repr(e)[:300]]}
            r['file'] = os.path.basename(f); out.append(r)
            print(json.dumps({k: r.get(k) for k in ('file', 'pass', 'stages', 'boards', 'widgets', 'q_ok', 'q_total', 'wrong_rejected', 'progress', 'problems')}, ensure_ascii=False))
            ctx.close()
        br.close()
    json.dump(out, open('/workspace/nova-kids/factory/out/test-results.json', 'w'), indent=1, ensure_ascii=False)
