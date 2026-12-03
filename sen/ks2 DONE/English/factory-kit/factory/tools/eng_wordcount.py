"""Word counts for English lessons: passage, Jeff lines, instructions, total visible text."""
import json, re, sys, glob
def wc(t): return len(re.findall(r"[A-Za-z0-9’']+", re.sub(r'\*\*', '', str(t))))
def sents(t): return len(re.findall(r'[.!?](\s|$)', re.sub(r'\*\*', '', t).strip()))
def walk(o, acc):
    if isinstance(o, dict):
        for k, v in o.items():
            if k in ('id', 'type', 'widget', 'skin', 'objects', 'source', 'ans', 'answer', 'bin', 'kind', 'skill', 'mood', 'phase', 'subject', 'strand', 'need', 'color', 'c', 'colors'): continue
            walk(v, acc)
    elif isinstance(o, list):
        for v in o: walk(v, acc)
    elif isinstance(o, str): acc.append(o)
rows = []
for f in sorted(sys.argv[1:]):
    L = json.load(open(f)); passage = 0; pmax = 0; jeff = []; intro = []; says = []
    for st in L['stages']:
        jeff += st['jeff']
        for b in st['blocks']:
            if b.get('widget') == 'reader': passage = sum(wc(p) for p in b['paras']); pmax = max(wc(p) for p in b['paras'])
            if b.get('jeff'): jeff.append(b['jeff'])
            for k in ('intro', 'prompt', 'kicker'):
                if b.get(k) and b['type'] == 'widget': intro.append(b[k])
            if b['type'] == 'board':
                for c in b['concepts']:
                    for bt in c['beats']: says.append(bt['say'])
    acc = []; walk(L, acc); tot = sum(wc(t) for t in acc)
    rows.append((L['id'], passage, pmax, max(wc(j) for j in jeff), sum(1 for j in jeff if sents(j) > 1), round(sum(wc(i) for i in intro) / max(1, len(intro)), 1), max(wc(s) for s in says), sum(1 for s in says if sents(s) > 1), tot))
print('lesson | passage words | longest para | longest Jeff line | Jeff lines >1 sentence | avg widget instruction words | longest board line | board lines >1 sentence | all on-screen words')
for r in rows: print(' | '.join(map(str, r)))
