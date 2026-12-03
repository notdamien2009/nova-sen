"""NOVA KS2 English authoring helpers (on top of kit.py). Lessons: Y{year}-ENG-L{nnn}.json, subject English."""
from kit import beat, pred, board, widget, stage, explain, write_lesson, Q

def B(say, mood=None, do=None, write=None, predict=None): return beat(say, mood, do if do is None or isinstance(do, list) else [do], write, predict)
def P(q, choices, answer, right=None, wrong=None): return pred(q, choices, answer, right, wrong)
def C(title, words, beats, kw=None, rem=None, watch=None, caption=None):
    sc = {'type': 'sentence', 'words': words}
    if caption: sc['caption'] = caption
    c = {'title': title, 'scene': sc, 'beats': beats}
    for k, v in (('keyWords', kw), ('remember', rem), ('watch', watch)):
        if v: c[k] = v
    return c
def M(id, prompt, choices, ans, hint, explain_='', shuffle=None):
    assert ans in choices, (id, ans)
    b = Q('mcq', id, prompt, ans, hint, explain_, choices=choices)
    if shuffle is False: b['shuffle'] = False
    return b
def IN(id, prompt, ans, hint, explain_=''): return Q('input', id, prompt, ans, hint, explain_, inputmode='text')
def SORT(id, prompt, bins, tiles, hint, explain_=''):
    return Q('sort', id, prompt, None, hint, explain_, bins=[{'id': a, 'label': b} for a, b in bins], tiles=[{'text': t, 'bin': b} for t, b in tiles])
def ORD(id, prompt, answer, items, hint, explain_=''):
    assert sorted(answer) == sorted(items); return Q('order', id, prompt, answer, hint, explain_, items=items)
def G(text, ans, why, hint=None, opts=None):
    d = {'text': text, 'ans': ans, 'why': why}
    if hint: d['hint'] = hint
    if opts: d['opts'] = opts
    return d
def gapfill(id, title, items, opts=None, intro=None, kicker='✍️ Interactive gap-fill', jeff=None):
    return widget('gapfill', id, title, kicker, intro, jeff, items=items, **({'opts': opts} if opts else {}))
def SF(sentence, need, fix, why, hint=None):
    w = sentence.split(); d = {'words': w, 'need': need, 'fix': fix, 'why': why, 'kind': 'fix'}
    if hint: d['hint'] = hint
    return d
def PT(sentence, need, why, kind='cap', mark=None, marks=None, hint=None):
    d = {'words': sentence.split(), 'need': need, 'why': why, 'kind': kind}
    for k, v in (('mark', mark), ('marks', marks), ('hint', hint)):
        if v: d[k] = v
    return d
def spotfix(id, title, items, intro=None, kicker='🕵️ Spot the mistake', jeff=None): return widget('spotfix', id, title, kicker, intro, jeff, items=items)
def punctap(id, title, items, intro=None, kicker='👆 Punctuation tap', jeff=None): return widget('punctap', id, title, kicker, intro, jeff, items=items)
def SB(words, why, extra=None, hint=None, say=None):
    d = {'words': words, 'why': why}
    for k, v in (('extra', extra), ('hint', hint), ('say', say)):
        if v: d[k] = v
    return d
def sentbuild(id, title, items, intro=None, kicker='🧱 Sentence builder', jeff=None): return widget('sentbuild', id, title, kicker, intro, jeff, items=items)
def RQ(skill, q, choices, ans, why, hint=None, para=None):
    assert ans in choices, q
    d = {'skill': skill, 'q': q, 'choices': choices, 'ans': ans, 'why': why}
    if hint: d['hint'] = hint
    if para: d['para'] = para
    return d
def reader(id, title, ptitle, paras, qs, glossary=None, byline=None, intro=None, kicker='📚 Reading detective', jeff=None):
    kw = {'ptitle': ptitle, 'paras': paras, 'qs': qs}
    if glossary: kw['glossary'] = glossary
    if byline: kw['byline'] = byline
    return widget('reader', id, title, kicker, intro, jeff, **kw)
def classify(id, title, options, items, prompt=None, kicker='🍪 Warm-up game', intro=None, jeff=None):
    kw = {'options': options, 'items': [{'text': t, 'ans': a, 'why': w} for t, a, w in items]}
    if prompt: kw['prompt'] = prompt
    return widget('classify', id, title, kicker, intro, jeff, **kw)

def lesson(year, n, title, strand, phase, subtitle, chips, sticker, stages, skin=None):
    L = {'id': 'Y%d-ENG-L%03d' % (year, n), 'year': year, 'lesson': n, 'subject': 'English', 'strand': strand, 'title': title,
         'subtitle': subtitle, 'chips': chips, 'skin': skin or ('younger' if year < 5 else 'older'), 'objects': 'cookies',
         'sticker': {'emoji': sticker[0], 'label': sticker[1]}, 'phase': phase,
         'source': 'NEW KS2 English build (Dec 2026). All passages and sentences are original NOVA writing.', 'stages': stages}
    for st in stages:
        for b in st['blocks']:
            pass
    return L
def S(key, title, jeff, parent, blocks):
    return stage(key, {'start': 'Start', 'learn': 'Learn', 'examples': 'Examples', 'practice': 'Practice', 'exit': 'Exit'}[key], title, jeff, parent, blocks)
def label(blocks, word):
    qs = [b for b in blocks if b['type'] in ('mcq', 'input', 'order', 'sort')]
    for i, b in enumerate(qs): b['label'] = '%s %d of %d' % (word, i + 1, len(qs))
    return blocks
