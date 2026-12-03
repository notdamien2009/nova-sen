"""Board/widget review shots. usage: python3 tools/shot_boards.py Y4 '001:learn:1:4:dline' '017:learn-w:romanbuild' ..."""
import sys, os
from playwright.sync_api import sync_playwright
OUT = '/workspace/nova-kids/screenshots-review'; Y = sys.argv[1]
with sync_playwright() as p:
    br = p.chromium.launch(channel='chrome', args=['--no-sandbox'])
    for spec in sys.argv[2:]:
        lid, stg, a, *rest = spec.split(':')
        ctx = br.new_context(viewport={'width': 1180, 'height': 860})
        ctx.add_init_script("localStorage.setItem('nova.prefs', JSON.stringify({speech:false,sound:false,parent:true,rate:1.25,reduce:false}))")
        pg = ctx.new_page(); pg.goto('file://' + os.path.abspath('out/NOVA-%s-L%s.html' % (Y, lid))); pg.wait_for_timeout(1000)
        try:
            if stg.endswith('-w'):
                stg = stg[:-2]; pg.click('#tab-' + stg); pg.wait_for_timeout(500)
                el = pg.query_selector('#stage-%s .widget.%s' % (stg, a)); el.scroll_into_view_if_needed(); pg.wait_for_timeout(500)
                card = el.evaluate_handle('e=>e.closest(".card")').as_element(); f = '%s/%s-L%s-%s.png' % (OUT, Y, lid, a); card.screenshot(path=f)
            else:
                ci, steps, name = int(a), int(rest[0]), rest[1]
                pg.click('#tab-' + stg); pg.wait_for_timeout(500); bd = pg.query_selector('#stage-%s .board' % stg); bd.scroll_into_view_if_needed()
                bd.query_selector_all('.cbtn')[ci - 1].click(); pg.wait_for_timeout(700)
                for _ in range(steps):
                    pr = bd.query_selector('.predict .choice:not([disabled])')
                    if pr: pr.click(); pg.wait_for_timeout(300); bd.query_selector('.predict .btn.green').click(); pg.wait_for_timeout(2600); continue
                    nx = [b for b in bd.query_selector_all('.tbtn') if b.inner_text().startswith('Next')]
                    if not nx: break
                    nx[0].click(); pg.wait_for_timeout(2600)
                f = '%s/%s-L%s-board-%s.png' % (OUT, Y, lid, name); bd.screenshot(path=f)
            print(f)
        except Exception as e: print('FAIL', spec, repr(e)[:200])
        ctx.close()
    br.close()
