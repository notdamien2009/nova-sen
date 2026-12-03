"""NOVA Kids v2 authoring kit: helpers that make blocks, convert old questions, and check maths."""
import json, re, os, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ONES = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen']
TENS = ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety']
def w2(n): return ONES[n] if n < 20 else TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
def words(n):
    if n == 1000: return 'one thousand'
    h, r = divmod(n, 100)
    if not h: return w2(r)
    return ONES[h] + ' hundred' + (' and ' + w2(r) if r else '')
WORDNUM = {words(i): i for i in range(0, 1001)}
def num(x):
    if isinstance(x, (int, float)): return x
    s = str(x).strip()
    return int(s) if re.fullmatch(r'-?\d+', s) else s
def pv(n): return {'h': n // 100, 't': n // 10 % 10, 'o': n % 10}

# ---------- maths auto-check for prompts written in words (guards old content too) ----------
def auto_check(prompt, answer, choices=None):
    p = re.sub(r'\*\*', '', prompt).replace('−', '-').replace('–', '-')
    a = str(answer)
    m = re.search(r'(\d+) (more|less) than (\d+)', p)
    if m:
        d, op, x = int(m.group(1)), m.group(2), int(m.group(3))
        return str(x + d if op == 'more' else x - d) == a
    m = re.fullmatch(r'\s*(?:What is )?(\d+) ([+-]) (\d+)(?: =)?\s*\??\s*', p)
    if m:
        x, op, y = int(m.group(1)), m.group(2), int(m.group(3))
        return str(x + y if op == '+' else x - y) == a
    m = re.search(r'In (\d+), what is the (\d) worth', p) or re.search(r'What is the (\d) worth in (\d+)', p)
    if m:
        if p.startswith('In'): n, d = m.group(1), m.group(2)
        else: d, n = m.group(1), m.group(2)
        if n.count(d) != 1: return None
        return str(int(d) * 10 ** (len(n) - 1 - n.index(d))) == a
    m = re.search(r'(\d) hundreds?, (\d) tens? and (\d) ones?', p)
    if m and re.fullmatch(r'\d+', a): return int(a) == int(m.group(1)) * 100 + int(m.group(2)) * 10 + int(m.group(3))
    m = re.search(r'[Ww]hich words match (\d+)', p)
    if m: return words(int(m.group(1))) == a
    m = re.search(r'[Ww]hich numeral is ([a-z\- ]+?)\??$', p)
    if m: return WORDNUM.get(m.group(1).strip()) == num(a)
    m = re.search(r'[Ww]hich is (greater|smaller|bigger|less): (\d+) or (\d+)', p)
    if m:
        x, y = int(m.group(2)), int(m.group(3))
        return str(max(x, y) if m.group(1) in ('greater', 'bigger') else min(x, y)) == a
    m = re.search(r'smallest to (?:greatest|largest)', p)
    if m and re.fullmatch(r'[\d, ]+', a):
        v = [int(x) for x in a.split(',')]; return v == sorted(v)
    m = re.search(r'(?:greatest|largest) to smallest', p)
    if m and re.fullmatch(r'[\d, ]+', a):
        v = [int(x) for x in a.split(',')]; return v == sorted(v, reverse=True)
    return None

def seq_rule(seq):
    """seq has ints and one '?'. Return (missing value, step) when the jump is constant."""
    idx = seq.index('?'); vals = [(i, v) for i, v in enumerate(seq) if v != '?']
    (i0, v0), (i1, v1) = vals[0], vals[1]
    step = (v1 - v0) // (i1 - i0)
    if any(v != v0 + (i - i0) * step for i, v in vals): return None, None
    return v0 + (idx - i0) * step, step

# ---------- block makers ----------
def Q(kind, id, prompt, answer=None, hint='', explain='', **kw):
    b = {'type': kind, 'id': id, 'prompt': prompt, 'hint': hint, 'explain': explain}
    if answer is not None: b['answer'] = answer
    b.update({k: v for k, v in kw.items() if v is not None}); return b
def mcq(id, prompt, choices, answer, hint, explain='', **kw):
    return Q('mcq', id, prompt, num(answer), hint, explain, choices=[num(c) for c in choices], **kw)
def inp(id, prompt, answer, hint, explain='', **kw): return Q('input', id, prompt, str(answer), hint, explain, **kw)
def cmpq(id, a, b, hint=None, explain=None, **kw):
    s = '>' if a > b else '<' if a < b else '='
    return Q('compare', id, kw.pop('prompt', 'Which sign goes between **%d** and **%d**?' % (a, b)), s,
             hint or 'Start with the hundreds. If they match, look at the tens, then the ones.',
             explain or '%d %s %d.' % (a, s, b), a=a, b=b, **kw)
def order(id, prompt, items, ascending=True, hint='', explain='', **kw):
    ans = sorted(items, reverse=not ascending)
    return Q('order', id, prompt, ans, hint, explain or ', '.join(map(str, ans)) + '.', items=items, ascending=ascending, **kw)
def widget(w, id, title, kicker=None, intro=None, jeff=None, **kw):
    b = {'type': 'widget', 'widget': w, 'id': id, 'title': title}
    for k, v in (('kicker', kicker), ('intro', intro), ('jeff', jeff)):
        if v: b[k] = v
    b.update(kw); return b
def board(id, title, concepts): return {'type': 'board', 'id': id, 'title': title, 'concepts': concepts}
def beat(say, mood=None, do=None, write=None, predict=None, verify=None):
    b = {'say': say}
    if mood: b['mood'] = mood
    if do: b['do'] = do
    if write: b['write'] = write
    if predict: b['predict'] = predict
    if verify: b['verify'] = verify
    return b
def pred(q, choices, answer, right=None, wrong=None):
    p = {'q': q, 'choices': choices, 'answer': answer}
    if right: p['right'] = right
    if wrong: p['wrong'] = wrong
    return p
def heading(kicker, title, text=None):
    b = {'type': 'heading', 'kicker': kicker, 'title': title}
    if text: b['text'] = text
    return b
def explain(id, prompt, model, parent=None, starter=None):
    b = {'type': 'explain', 'id': id, 'prompt': prompt, 'model': model}
    if parent: b['parent'] = parent
    if starter: b['starter'] = starter
    return b
def stage(key, label, title, jeff, parent, blocks):
    return {'key': key, 'label': label, 'title': title, 'jeff': jeff, 'parent': parent, 'blocks': blocks}

# ---------- old (Sept 2026) lesson import ----------
def load_old(n):
    f = os.path.join(ROOT, 'extracts', 'NOVA-KS2-Maths-Y3-L%03d.extract.json' % n)
    if not os.path.exists(f): return None
    return json.load(open(f, encoding='utf-8'))
def old_parts(d):
    """-> dict stage_index -> {'jeff':[], 'parent':[], 'qs':[{prompt,choices,answer,hint,id}], 'rules':[]}"""
    out = {}
    for st in d['stages']:
        o = {'jeff': [], 'parent': [], 'qs': [], 'rules': []}; last = None
        for it in st['items']:
            k = it['k']
            if k == 'jeff': o['jeff'].append(it['t'])
            elif k == 'parent': o['parent'].append(it['t'].lstrip('* ').strip())
            elif k == 'h3': last = it['t']
            elif k == 'q': o['qs'].append({'id': it['id'], 'prompt': last or '', 'choices': it.get('choices', []), 'answer': it['answer'], 'hint': ''})
            elif k == 'hint' and o['qs']: o['qs'][-1]['hint'] = it['t'].lstrip('* ').strip()
            elif k in ('rule', 'visual-caption'): o['rules'].append(it['t'])
        out[st['stage']] = o
    return out

def convert_old(q, nid, label=None):
    """Old multiple-choice question -> new block, with sequences, verify and hint pictures added."""
    p = q['prompt'].strip(); ch = [c for c in q['choices'] if c not in ('Neither', 'I cannot tell')]; ans = q['answer']; hint = q['hint'] or 'Look carefully at each place: hundreds, tens, ones.'
    extra = {}
    # sign questions become Muncher compare questions
    m = re.search(r'sign makes this true\?\s*(\d+)\s*_+\s*(\d+)', p)
    if m: return cmpq(nid, int(m.group(1)), int(m.group(2)), hint=hint, label=label)
    # sequences "4, 8, 12, ___" / "What is the jump? 12, 16, 20" / "Which number completes 68, 72, 76, ___?"
    m = re.search(r'((?:\d+|_+), (?:(?:\d+|_+),? ?)+)\??$', p)
    if m and ('_' in m.group(1) or 'jump' in p.lower()):
        raw = [x.strip() for x in m.group(1).split(',') if x.strip()]
        seq = ['?' if '_' in x else int(x) for x in raw]
        if 'jump' in p.lower() and '?' not in seq:
            step = seq[1] - seq[0]
            extra = dict(seq=seq, hintViz={'type': 'hops', 'seq': seq, 'step': step, 'next': False}); prompt = 'What is the jump?'
            expl = '%s each time.' % (('+' if step > 0 else '−') + str(abs(step)))
            return mcq(nid, prompt, ch, ans, hint, expl, label=label, verify=['%d-%d' % (seq[1], seq[0]), num(ans)], shuffle=False, **extra)
        val, step = seq_rule(seq)
        if val is not None:
            known = [x for x in seq if x != '?']
            prompt = 'What comes next?' if seq[-1] == '?' else 'What is missing?'
            prev = seq[seq.index('?') - 1] if seq.index('?') > 0 else None
            ver = '%d%s%d' % (prev, '+' if step > 0 else '-', abs(step)) if prev is not None else None
            sign = '+' if step > 0 else '−'
            return mcq(nid, prompt, ch, ans, hint, '%s%d each time, so the missing number is **%s**.' % (sign, abs(step), ans), label=label, seq=seq,
                       verify=ver, hintViz={'type': 'hops', 'seq': known[:3], 'step': step} if step > 0 else None)
    # "100 more than 428 is…"
    m = re.search(r'(\d+) (more|less) than (\d+)', p)
    if m:
        d, op, x = int(m.group(1)), m.group(2), int(m.group(3)); r = x + d if op == 'more' else x - d
        place = {1: 'ones', 10: 'tens', 100: 'hundreds', 50: 'fifties'}.get(d, '')
        return mcq(nid, 'What is %d %s than %d?' % (d, op, x), ch, ans, hint, '%d %s %d = %d.' % (x, '+' if op == 'more' else '−', d, r), label=label,
                   verify='%d%s%d' % (x, '+' if op == 'more' else '-', d))
    m = re.fullmatch(r'(?:What is )?(\d+) ([+−-]) (\d+)(?: =)?\s*\??', p)
    if m:
        x, op, y = int(m.group(1)), m.group(2), int(m.group(3)); opn = '+' if op == '+' else '-'
        r = x + y if opn == '+' else x - y
        return mcq(nid, '%d %s %d = ?' % (x, '+' if opn == '+' else '−', y), ch, ans, hint, '%d %s %d = **%d**. %s' % (x, '+' if opn == '+' else '−', y, r, changed(x, r)), label=label,
                   verify='%d%s%d' % (x, opn, y), pic=None)
    ok = auto_check(p, ans, ch)
    if ok is False: raise ValueError('OLD CONTENT MATHS ERROR: %s -> %s' % (p, ans))
    return mcq(nid, p, ch, ans, hint, hint if not hint.startswith('Look') else '', label=label)

def changed(a, r):
    A, R = '%04d' % a, '%04d' % r; nm = ['thousands', 'hundreds', 'tens', 'ones']
    ch = [nm[i] for i in range(4) if A[i] != R[i]]
    if len(ch) == 1: return 'Only the %s digit changed.' % ch[0]
    return 'The %s digits changed.' % ' and '.join(ch)

def dedupe(L):
    seen = set()
    for st in L['stages']:
        keep = []
        for b in st['blocks']:
            if b['type'] in ('mcq', 'input', 'compare', 'order') and 'prompt' in b:
                k = re.sub(r'\*', '', b['prompt']) + str(b.get('seq', '')) + str(b.get('a', '')) + str(b.get('b', '')) + str(b.get('items', ''))
                if k in seen: continue
                seen.add(k)
            keep.append(b)
        st['blocks'] = keep
    for st in L['stages']:
        word = {'start': 'Warm-up', 'practice': 'Practice', 'exit': 'Exit'}.get(st['key'])
        if word:
            qs = [b for b in st['blocks'] if b['type'] in ('mcq', 'input', 'order', 'compare', 'sort', 'build')]
            for i, b in enumerate(qs):
                tail = b.get('label', '').split(' — ', 1)[1] if ' — ' in b.get('label', '') else ''
                b['label'] = '%s %d of %d' % (word, i + 1, len(qs)) + (' — ' + tail if tail else '')
    return L

def write_lesson(L):
    dedupe(L)
    p = os.path.join(ROOT, 'lessons', '%s.json' % L['id'])
    json.dump(L, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return p

def safe_convert(q, nid, label=None):
    p = q['prompt']
    if not re.search(r'\d', p) and not re.search(r'[Ww]hich numeral is', p) and not re.search(r'sentence|explain|mistake|true', p, re.I):
        return None  # old prompt depended on a picture we no longer have
    try: return convert_old(q, nid, label)
    except ValueError: raise
def old_qs(n, stage_idx, prefix, start_label=None):
    d = load_old(n)
    if not d: return []
    P = old_parts(d); out = []
    for q in P.get(stage_idx, {'qs': []})['qs']:
        b = safe_convert(q, prefix + q['id'])
        if b: out.append(b)
    return out
def old_parent(n, stage_idx):
    d = load_old(n)
    if not d: return None
    p = old_parts(d).get(stage_idx, {}).get('parent') or []
    return p[0] if p else None
def label_all(blocks, word):
    qs = [b for b in blocks if b['type'] in ('mcq', 'input', 'order', 'compare', 'sort', 'build')]
    for i, b in enumerate(qs):
        tag = b.get('label', '')
        b['label'] = '%s %d of %d' % (word, i + 1, len(qs)) + ((' — ' + tag) if tag and ' of ' not in tag else '')
    return blocks
