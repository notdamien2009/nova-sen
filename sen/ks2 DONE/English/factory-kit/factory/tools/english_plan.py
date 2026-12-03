#!/usr/bin/env python3
"""NOVA KS2 English lesson plan generator (Y3-Y6) -> CSV + Markdown.
Topics follow the NOVA KS2 English curriculum doc, plus a few DfE statutory gaps (marked +DfE).
Each topic becomes 2-6 phased lessons; strands are interleaved (fair queue) so a week mixes
grammar, spelling, reading and writing. Totals are pinned to the curriculum doc: 140/139/131/165."""
import csv, math, os, re
TARGET = {3: 140, 4: 139, 5: 131, 6: 165}
R, SP, HW, CO, G, SL = 'Reading', 'Spelling', 'Handwriting', 'Composition', 'GVP', 'Spoken'
STRAND = {R: 'Reading', SP: 'Writing — Spelling', HW: 'Writing — Handwriting', CO: 'Writing — Composition', G: 'Grammar, Vocab & Punctuation', SL: 'Spoken Language'}
DFE = {R: 'Reading — comprehension', SP: 'Writing — transcription: spelling (Appendix 1)', HW: 'Writing — handwriting', CO: 'Writing — composition', G: 'Writing — vocabulary, grammar & punctuation (Appendix 2)', SL: 'Spoken language (Y1–6 statements)'}
BASE = {R: 3, SP: 4, HW: 2, CO: 3, G: 4, SL: 2}
# topic: (cat, title, fixed_count or None, extra)  -- order inside a strand = teaching order
Y = {}
Y[3] = [
 (G, "Choosing 'a' or 'an' correctly", 2), (G, 'Word families showing how words relate in form and meaning', None),
 (G, 'Noun prefixes: super-, anti-, auto-', 3), (G, 'Expressing time, place and cause using conjunctions, adverbs and prepositions', 5),
 (G, "+DfE Extending sentences with more than one clause: when, if, because, although", None),
 (G, 'Introducing paragraphs to group related material', 3), (G, 'The present perfect form of verbs, contrasted with the simple past', None),
 (G, 'Inverted commas to punctuate direct speech', 5),
 (SP, 'Adding suffixes beginning with vowel letters to longer words', None), (SP, 'Prefixes: dis-, mis-, in-/il-/im-/ir-, re-, sub-, inter-, super-, anti-, auto-', 5),
 (SP, 'The suffixes -ation and -ly', None), (SP, 'Word endings that sound like -sure/-ture, -sion, and the suffix -ous', None),
 (SP, 'Endings that sound like /shuhn/: -tion, -sion, -ssion, -cian', None), (SP, 'Words with ch sounding like /k/ or /sh/, and endings -gue/-que', 3),
 (SP, 'The possessive apostrophe with plural words, and tricky homophones', None),
 (SP, 'Year 3-4 statutory spelling words (practice set 1)', 3), (SP, 'Year 3-4 statutory spelling words (practice set 2)', 3),
 (R, '+DfE Word reading: using root words, prefixes and suffixes to read and understand new words', None),
 (R, 'Listening to and discussing fiction, poetry, plays, non-fiction and reference books', None), (R, 'Using dictionaries to check word meanings', None),
 (R, 'Building familiarity with myths, legends and traditional tales, and retelling them', None), (R, 'Identifying themes and conventions across a range of books', None),
 (R, 'Preparing poems and playscripts to read aloud and perform', None), (R, 'Discussing words and phrases that capture interest and imagination', None),
 (R, 'Recognising different forms of poetry (e.g. free verse, narrative poetry)', None), (R, 'Checking a text makes sense, and explaining word meaning in context', None),
 (R, 'Asking questions to improve understanding of a text', None), (R, 'Drawing inferences about feelings, thoughts and motives, justified with evidence', None),
 (R, 'Predicting what might happen from details stated and implied', None), (R, 'Identifying and summarising main ideas from more than one paragraph', None),
 (R, 'Identifying how language, structure and presentation contribute to meaning', None), (R, 'Retrieving and recording information from non-fiction', None),
 (HW, 'Handwriting: joining letters with diagonal and horizontal strokes', None), (HW, 'Handwriting: increasing legibility, consistency and quality', None),
 (CO, 'Planning: discussing similar writing to learn its structure, vocabulary and grammar', None), (CO, 'Composing and rehearsing sentences orally, including dialogue', None),
 (CO, 'Organising paragraphs around a theme', None), (CO, 'Narrative writing: creating settings, characters and plot', None),
 (CO, 'Non-narrative writing: using headings and sub-headings', None), (CO, 'Evaluating and editing: assessing effectiveness and proposing improvements', None),
 (CO, 'Proof-reading for spelling and punctuation errors', None), (CO, 'Reading own writing aloud with appropriate intonation and volume', None),
 (SL, 'Listening and responding, and asking relevant questions to extend understanding', None), (SL, 'Giving well-structured descriptions, explanations and narratives', None),
 (SL, 'Participating in discussions, presentations and role play', None), (SL, 'Considering and building on the contributions of others', None)]
Y[4] = [
 (G, 'The difference between plural and possessive -s', None), (G, "Standard English verb forms (e.g. 'we were' not 'we was')", None),
 (G, '+DfE Determiners and possessive pronouns', 3),
 (G, 'Expanding noun phrases with modifying adjectives, nouns and preposition phrases', None), (G, 'Fronted adverbials, and using a comma after them', None),
 (G, 'Using paragraphs to organise ideas around a theme', None), (G, 'Choosing pronouns or nouns for cohesion and to avoid repetition', None),
 (G, 'Punctuating direct speech fully, including commas and end punctuation', None), (G, 'Apostrophes to mark plural possession', None),
 (SP, 'The prefix in- and its forms (il-, im-, ir-) before different letters', None), (SP, 'Words with the /i/ sound spelt y, and the /u/ sound spelt ou', None),
 (SP, 'Words with unusual letter patterns (Greek and French origin), /s/ spelt sc, and /ei/ spelt ei, eigh or ey', None),
 (SP, 'Using the first two or three letters of a word to check spelling in a dictionary', 3),
 (SP, 'Year 3-4 statutory spelling words (practice set 3)', 3), (SP, 'Year 3-4 statutory spelling words (practice set 4)', 3),
 (R, '+DfE Word reading: reading further exception words, noting unusual spellings', None),
 (R, 'Reading books structured in different ways for a range of purposes', None), (R, 'Increasing familiarity with fairy stories, myths and legends', None),
 (R, 'Discussing and comparing themes and conventions in what is read', None), (R, 'Preparing poems and playscripts to perform, showing understanding through intonation', None),
 (R, 'Recognising a wider range of poetic forms and structures', None), (R, 'Discussing understanding and explaining the meaning of words in context', None),
 (R, 'Asking questions to improve understanding of a text', None), (R, 'Drawing inferences, justified with evidence from the text', None),
 (R, 'Predicting what might happen from details stated and implied', None), (R, 'Identifying main ideas across more than one paragraph and summarising them', None),
 (R, 'Identifying how language, structure and presentation contribute to meaning', None), (R, 'Retrieving and recording information from non-fiction, using contents and indexes', None),
 (R, 'Participating in discussion about books, taking turns and listening to others', None),
 (HW, 'Handwriting: consistent, legible joined writing at increasing speed', None),
 (CO, 'Planning: discussing and recording ideas before writing', None), (CO, 'Building a varied and rich vocabulary and range of sentence structures', None),
 (CO, 'Using simple organisational devices in non-narrative writing', None), (CO, 'Proposing changes to grammar and vocabulary, including accurate pronoun use', None),
 (CO, 'Proof-reading for spelling and punctuation errors', None), (CO, 'Reading own writing aloud, controlling tone and volume for meaning', None),
 (SL, 'Using spoken language to speculate, hypothesise and explore ideas', None), (SL, 'Speaking audibly and fluently with increasing command of Standard English', None),
 (SL, 'Participating in drama, formal presentations and debate', None), (SL, 'Selecting appropriate registers for effective communication', None)]
Y[5] = [
 (G, 'Converting nouns or adjectives into verbs using suffixes (-ate, -ise, -ify)', None), (G, 'Verb prefixes: dis-, de-, mis-, over-, re-', None),
 (G, 'Relative clauses using who, which, where, when, whose, that', None), (G, 'Indicating degrees of possibility using adverbs or modal verbs', None),
 (G, 'Devices to build cohesion within a paragraph', None), (G, 'Linking ideas across paragraphs using adverbials of time, place and number', None),
 (G, 'Brackets, dashes or commas to indicate parenthesis', None), (G, 'Using commas to clarify meaning or avoid ambiguity', None),
 (SP, "Endings that sound like -shus (-cious or -tious)", None), (SP, 'Endings that sound like -shul (-cial or -tial)', None),
 (SP, 'Words ending -ant/-ance/-ancy and -ent/-ence/-ency', None), (SP, 'Words ending -able/-ably and -ible/-ibly', None),
 (SP, 'Using a hyphen to join a prefix to a root word', None), (SP, "The 'i before e except after c' rule, and its exceptions", None),
 (SP, "Tricky words containing the letter-string 'ough'", None), (SP, 'Homophones and words that are often confused (e.g. affect/effect, practice/practise)', None),
 (SP, 'Year 5-6 statutory spelling words (practice set 1)', None), (SP, 'Year 5-6 statutory spelling words (practice set 2)', None),
 (R, '+DfE Word reading: using morphology and etymology to read and understand new words', None),
 (R, 'Reading and discussing an increasingly wide range of fiction, poetry, plays and non-fiction', None),
 (R, 'Increasing familiarity with myths, legends, modern fiction and books from other cultures', None), (R, 'Recommending books to peers, giving reasons for choices', None),
 (R, 'Identifying and discussing themes and conventions across a wide range of writing', None), (R, 'Making comparisons within and across books', None),
 (R, 'Learning a wider range of poetry by heart', None), (R, 'Preparing poems and plays to read aloud and perform, showing understanding', None),
 (R, 'Checking a book makes sense, and exploring word meaning in context', None), (R, 'Asking questions to improve understanding', None),
 (R, 'Drawing inferences, justified with evidence from the text', None), (R, 'Predicting what might happen from details stated and implied', None),
 (R, 'Summarising main ideas from more than one paragraph, identifying key details', None), (R, 'Identifying how language, structure and presentation contribute to meaning', None),
 (R, 'Discussing and evaluating how authors use language, including figurative language', None), (R, 'Distinguishing between statements of fact and opinion', None),
 (R, 'Retrieving, recording and presenting information from non-fiction', None),
 (HW, 'Handwriting: choosing letter style and the best writing implement for a task', None),
 (CO, 'Planning: identifying audience and purpose, and using models for own writing', None), (CO, 'Noting and developing ideas, drawing on reading and research', None),
 (CO, 'Considering how authors develop characters and settings', None), (CO, 'Selecting grammar and vocabulary to enhance meaning', None),
 (CO, 'Describing settings, characters and atmosphere, integrating dialogue', None), (CO, 'Précising longer passages', None),
 (CO, 'Using a wide range of devices to build cohesion within and across paragraphs', None), (CO, 'Using headings, bullet points and underlining to structure text', None),
 (CO, "Assessing the effectiveness of own and others' writing", None), (CO, 'Ensuring consistent and correct tense and subject-verb agreement', None),
 (CO, 'Proof-reading for spelling and punctuation errors', None), (CO, 'Performing own compositions with appropriate intonation and volume', None),
 (SL, 'Participating in formal debates and structured discussions', None), (SL, 'Gaining, maintaining and monitoring the interest of listeners', None),
 (SL, 'Giving reasoned justifications for views and opinions', None)]
Y[6] = [
 (G, "Informal vs formal vocabulary (e.g. 'find out' vs 'discover')", None), (G, 'Synonyms and antonyms', None),
 (G, 'Using the passive voice to affect how information is presented', None), (G, 'Informal vs formal sentence structures, including subjunctive forms', None),
 (G, 'Linking ideas across paragraphs using a wider range of cohesive devices', None), (G, '+DfE Ellipsis: leaving out words to avoid repetition', 3),
 (G, 'Layout devices: headings, sub-headings, columns, bullets and tables', None),
 (G, 'The semi-colon, colon and dash to mark boundaries between clauses', None), (G, 'Using a colon to introduce a list, and semi-colons within lists', None),
 (G, 'Punctuating bullet points consistently', None), (G, 'Using hyphens to avoid ambiguity', None),
 (G, 'GPS revision: mixed grammar, punctuation and spelling (end-of-KS2 style)', None),
 (SP, 'Adding suffixes beginning with vowel letters to words ending -fer', None), (SP, 'Words with silent letters (e.g. doubt, island, lamb, solemn)', None),
 (SP, 'Using dictionaries and a thesaurus to check spelling, meaning and find alternatives', None),
 (SP, 'Year 5-6 statutory spelling words (practice set 3)', None), (SP, 'Year 5-6 statutory spelling words (practice set 4)', None),
 (R, 'Continuing to read and discuss an increasingly wide range of fiction, poetry and non-fiction', None),
 (R, 'Reading modern fiction, fiction from our literary heritage, and books from other cultures', None),
 (R, 'Identifying and discussing themes and conventions across a wide range of writing', None), (R, 'Making comparisons within and across books', None),
 (R, 'Checking a book makes sense, and exploring word meaning in context', None), (R, 'Drawing inferences, justified with evidence from the text', None),
 (R, 'Summarising main ideas from more than one paragraph, identifying key details', None), (R, 'Discussing and evaluating how authors use language, including figurative language', None),
 (R, 'Distinguishing between statements of fact and opinion', None), (R, 'Retrieving, recording and presenting information from non-fiction', None),
 (R, "Participating in discussions, building on others' ideas and challenging courteously", None), (R, 'Explaining and discussing understanding through formal presentations and debates', None),
 (R, 'Reading test skills: mixed retrieval, inference and vocabulary papers (end-of-KS2 style)', None),
 (HW, 'Writing legibly, fluently and with increasing speed', None),
 (CO, 'Planning: identifying audience and purpose, selecting the appropriate form', None), (CO, 'Drawing on reading and research to develop initial ideas', None),
 (CO, 'Selecting grammar and vocabulary, understanding how choices change meaning', None), (CO, 'Using further organisational and presentational devices to guide the reader', None),
 (CO, 'Proposing changes to vocabulary, grammar and punctuation to enhance effects', None), (CO, 'Ensuring correct subject and verb agreement, and choosing the appropriate register', None),
 (CO, 'Proof-reading for spelling and punctuation errors', None), (CO, 'Performing own compositions with appropriate intonation, volume and movement', None),
 (SL, 'Delivering formal presentations to an audience', None), (SL, 'Participating in structured debate, considering different viewpoints', None),
 (SL, 'Selecting appropriate registers for effective communication', None)]
PH = {1: ['first steps'], 2: ['first steps', 'applying it'], 3: ['first steps', 'guided practice', 'applying it'],
      4: ['first steps', 'guided practice', 'building fluency', 'applying it'], 5: ['first steps', 'guided practice', 'building fluency', 'more practice', 'applying it'],
      6: ['first steps', 'guided practice', 'building fluency', 'more practice', 'applying it', 'mastery check'],
      7: ['first steps', 'guided practice', 'building fluency', 'more practice', 'applying it', 'mixed review', 'mastery check']}
def idea(cat, t):
    tl = t.lower()
    if cat == SP:
        if 'statutory' in tl: return 'Word-sort + look-say-cover-write speed round; spot-the-misspelling in an original passage'
        if 'dictionary' in tl or 'thesaurus' in tl: return 'Alphabet-race classify (which page/guide word?) + choose-the-best-synonym cards'
        if 'apostrophe' in tl or 'homophone' in tl: return 'Drag-the-word gap-fill (there/their/they’re style) + punctuation tap for apostrophes'
        return 'Word-sort by spelling rule (drag words into rule bins) + word builder (root + affix) + spot-the-mistake'
    if cat == G:
        if any(k in tl for k in ('comma', 'inverted', 'speech', 'apostroph', 'colon', 'hyphen', 'bullet', 'parenthesis', 'dash')): return 'Punctuation tap (tap where the mark goes) + spot-the-mistake + Jeff’s board animating the rule'
        if any(k in tl for k in ('clause', 'conjunction', 'adverbial', 'noun phrase', 'passive', 'cohesion', 'linking', 'paragraph', 'ellipsis', 'subjunctive', 'formal')): return 'Sentence builder (tap words into order) + drag-the-word gap-fill + mini original passage'
        if 'revision' in tl: return 'Timed mixed GPS quiz: gap-fill, punctuation tap, spot-the-mistake, word-sort'
        return "Drag-the-word gap-fill + word-sort + spot-the-mistake (e.g. 'a apple' → 'an apple')"
    if cat == R:
        if 'word reading' in tl: return 'Word builder (split root + affixes) then read the word in an original sentence'
        if 'poem' in tl or 'poetry' in tl or 'playscript' in tl or 'perform' in tl: return 'Original poem/playscript on screen + rehearse-aloud checklist + vocabulary questions'
        if 'test skills' in tl: return 'Timed original passage paper: retrieval, inference, vocabulary, sequencing, summary questions'
        if 'discussion' in tl or 'presentation' in tl or 'recommend' in tl: return 'Original passage + talk prompts with Jeff’s model answer and parent checklist'
        return 'Original reading passage + Retrieve 🔍 / Infer 🕵️ / Vocabulary 📖 questions (passage stays on screen)'
    if cat == HW: return 'Animated join demo on Jeff’s board + trace-then-copy offline task with self-check'
    if cat == CO:
        if 'proof' in tl or 'edit' in tl or 'propos' in tl or 'assess' in tl or 'agreement' in tl: return 'Spot-the-mistake in an original draft (tap and fix) + improve-the-sentence MCQ'
        if 'plan' in tl or 'ideas' in tl: return 'Plan organiser cards (order the story/report parts) + sentence builder'
        if 'aloud' in tl or 'perform' in tl: return 'Read-aloud rehearsal card (pause marks, emphasis) + self-review checklist'
        return 'Sentence builder + choose-the-better-word upgrade + short original model text'
    return 'Say-it-aloud prompts with Jeff’s model answer + parent/partner listening checklist'

def counts(year):
    tops = [{'cat': c, 'title': t.replace('+DfE ', ''), 'dfe_gap': t.startswith('+DfE'), 'n': f or BASE[c], 'fixed': f is not None} for c, t, f in Y[year]]
    diff = TARGET[year] - sum(x['n'] for x in tops)
    order = [G, SP, R, CO, SL] if diff > 0 else [R, CO, SP, G]
    k = 0
    while diff:
        moved = False
        for cat in order:
            for x in tops:
                if diff == 0: break
                if x['cat'] != cat or x['fixed']: continue
                if diff > 0 and x['n'] < 6 + (k > 1): x['n'] += 1; diff -= 1; moved = True
                elif diff < 0 and x['n'] > 2: x['n'] -= 1; diff += 1; moved = True
            if diff == 0: break
        k += 1
        if not moved and k > 10: raise SystemExit('cannot balance Y%d' % year)
    return tops

def schedule(year):
    tops = counts(year); q = {}
    for x in tops: q.setdefault(x['cat'], []).append(x)
    tot = {c: sum(x['n'] for x in v) for c, v in q.items()}; done = {c: 0 for c in q}
    pri = [G, SP, R, CO, R, HW, SL]
    seq = []
    while any(q.values()):
        c = min((c for c in q if q[c]), key=lambda c: (done[c] / tot[c], pri.index(c)))
        x = q[c].pop(0); seq.append(x); done[c] += x['n']
    rows = []; n = 0
    for x in seq:
        for ph in PH[x['n']]:
            n += 1
            rows.append({'year': year, 'n': n, 'strand': STRAND[x['cat']], 'phase': ph, 'title': x['title'],
                         'dfe': ('Reading — word reading' if x['title'].startswith('Word reading') else DFE[x['cat']]) + (' · added for DfE coverage' if x['dfe_gap'] else ''),
                         'idea': idea(x['cat'], x['title'])})
    blk = math.ceil(n / 6)
    for r in rows: r['block'] = min(6, (r['n'] - 1) // blk + 1)
    return rows

if __name__ == '__main__':
    base = '/workspace/nova-kids'
    allr = []
    for y in (3, 4, 5, 6): allr += schedule(y)
    with open(base + '/ks2-english-lessons.csv', 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f); w.writerow(['year', 'n', 'strand', 'phase', 'title', 'block', 'dfe_area', 'interactive_build_idea'])
        for r in allr: w.writerow([r['year'], r['n'], r['strand'], r['phase'], r['title'], r['block'], r['dfe'], r['idea']])
    md = ['# NOVA — KS2 English Lesson Plan (Years 3–6)', '',
          'Key Stage 2 lesson plan — Years 3, 4, 5 and 6, a firm 4 lessons a week, self-paced.', '',
          '## How this plan works', '',
          '- Built from the NOVA KS2 English Curriculum (Y3 140 · Y4 139 · Y5 131 · Y6 165 = **575 lessons**) and mapped to the DfE English programmes of study: '
          'Reading (word reading + comprehension), Writing (transcription: spelling Appendix 1 & handwriting; composition), Vocabulary, Grammar & Punctuation (Appendix 2) and Spoken Language.',
          '- Each topic becomes several lessons (first steps → guided practice → building fluency → more practice → applying it, plus a mastery check on the longest topics), the same pattern as the KS1 plan.',
          '- Unlike KS1, strands are **interleaved**: a typical week mixes a grammar, a spelling, a reading and a writing lesson, so nothing goes cold.',
          '- Topics marked “added for DfE coverage” fill statutory points the curriculum doc did not list separately (KS2 word reading, Y3 multi-clause sentences, Y4 determiners/possessive pronouns, Y6 ellipsis) plus two Y6 end-of-KS2 practice strands.',
          '- Every reading passage, poem and model text is **original NOVA writing** — no copyrighted texts. Independent reading and a weekly spelling test run alongside as standing routines.',
          '- Numbered in teaching order only, never tied to a calendar week. “Block X of 6” ≈ one half-term at 4 lessons a week.', '']
    md.append('| Year | Lessons | Reading | Spelling | Handwriting | Composition | Grammar, Vocab & Punct. | Spoken |'); md.append('|---|---|---|---|---|---|---|---|')
    for y in (3, 4, 5, 6):
        rs = [r for r in allr if r['year'] == y]
        c = lambda s: sum(1 for r in rs if r['strand'] == s)
        md.append('| Y%d | %d | %d | %d | %d | %d | %d | %d |' % (y, len(rs), c(STRAND[R]), c(STRAND[SP]), c(STRAND[HW]), c(STRAND[CO]), c(STRAND[G]), c(STRAND[SL])))
    md.append('| **Total** | **%d** | | | | | | |' % len(allr)); md.append('')
    for y in (3, 4, 5, 6):
        rs = [r for r in allr if r['year'] == y]
        md += ['## Year %d — %d lessons (%s skin)' % (y, len(rs), 'bright' if y < 5 else 'older'), '']
        last_b = None; last_t = None
        for r in rs:
            if r['block'] != last_b: md += ['', '### Block %d of 6' % r['block'], '']; last_b = r['block']
            md.append('%d. **%s** — %s — *%s*' % (r['n'], r['strand'], r['title'], r['phase']))
            if r['title'] != last_t: md.append('   - ▶ Interactive build idea: %s  ·  DfE: %s' % (r['idea'], r['dfe'])); last_t = r['title']
        md.append('')
    open(base + '/NOVA-KS2-English-Lesson-Plan.md', 'w', encoding='utf-8').write('\n'.join(md))
    for y in (3, 4, 5, 6):
        rs = [r for r in allr if r['year'] == y]
        print('Y%d' % y, len(rs), {s: sum(1 for r in rs if r['strand'] == s) for s in STRAND.values()}, 'topics', len({r['title'] for r in rs}))
    print('total', len(allr))
