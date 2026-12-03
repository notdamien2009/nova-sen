#!/usr/bin/env python3
"""Y3 English sample v2 (lighter reading load): L001-L002 'a' or 'an' (GVP), L003-L004 vowel suffixes (spelling).
Rules: Jeff lines one sentence; board lines one short sentence; passages 80-120 words in short paragraphs; 3 choices."""
from eng_core import *
from kit import explain
GVP, SPELL = 'Grammar, Vocab & Punctuation', 'Writing — Spelling'
AB = [('a', 'a …'), ('an', 'an …')]
DA = [('dbl', 'Double it 🔁'), ('add', 'Just add ➕')]
L = []

# ---------------- L001 ----------------
L.append(lesson(3, 1, "Choosing 'a' or 'an'", GVP, 'first steps',
 'When does **a** become **an**? Your ears know!',
 ['First steps', 'a · an', '✏️ Grammar'], ('🍎', 'A-or-An Ace'), [
 S('start', 'Hello from Jeff', ['Hello, word wizards — today two tiny words get a big job! 🍪'],
   'Vowels are a, e, i, o, u. Today’s rule is about the first sound of the next word.', [
   classify('vstart', 'Vowel or consonant?', ['vowel', 'consonant'], [
     ('a', 'vowel', '**a** is a vowel.'), ('b', 'consonant', '**b** is a consonant.'), ('e', 'vowel', '**e** is a vowel.'),
     ('t', 'consonant', '**t** is a consonant.'), ('o', 'vowel', '**o** is a vowel.'), ('u', 'vowel', 'a, e, i, o, u — the five vowels!')],
     jeff='Vowels are **a e i o u**.'),
   M('s1', 'Which letter is a **vowel**?', ['e', 'k', 's'], 'e', 'a, e, i, o, u', '**e** is a vowel.'),
   M('s2', 'Say it: “**a apple**”. How does it sound?', ['Clunky', 'Perfect'], 'Clunky', 'Say it slowly.', 'Clunky! Let’s fix it.', shuffle=False)]),
 S('learn', 'Learn — a or an?', ['Press ▶ and listen to the next word.'],
   'Say each phrase aloud together. Hearing “a apple” feel awkward is the key.', label([
   board('learnboard', 'a or an?', [
     C('Consonant sound → a', ['a', 'cake'], [
       B('Look at the little word **a** in front of cake.', 'point', {'hl': 0}),
       B('Now listen to the next word.', 'think', {'hl': 1}, predict=P('**cake** starts with…', ['a consonant sound', 'a vowel sound'], 'a consonant sound')),
       B('Consonant sound, so we say **a cake**!', 'celebrate', [{'tag': {'i': 1, 'text': 'consonant sound', 'color': 'b'}}], 'a cake')],
       '**consonant** b, c, d, f…', 'Consonant sound → **a**'),
     C('Vowel sound → an', ['a', 'apple'], [
       B('Say **a apple** — my mouth gets stuck!', 'think', {'hl': 0}, predict=P('**apple** starts with…', ['a vowel sound', 'a consonant sound'], 'a vowel sound')),
       B('Vowel sound, so **a** turns into **an**.', 'point', [{'strike': 0}, {'swap': {'i': 0, 'text': 'an'}}, {'tag': {'i': 1, 'text': 'vowel sound', 'color': 'o'}}], 'an apple'),
       B('**an apple** — smooth as custard!', 'celebrate')],
       '**vowel** a e i o u', 'Vowel sound → **an**'),
     C('Only the next word counts', ['a', 'big', 'egg'], [
       B('Which word decides: big or egg?', 'think', {'hl': 1}, predict=P('Which is right?', ['a big egg', 'an big egg'], 'a big egg')),
       B('Only the word straight after counts — **a big egg**.', 'point', [{'tag': {'i': 1, 'text': 'next word', 'color': 'y'}}]),
       B('Swap in **enormous** and it changes to **an**!', 'celebrate', [{'swap': {'i': 1, 'text': 'enormous', 'color': 'o'}}, {'swap': {'i': 0, 'text': 'an'}}], 'an enormous egg')],
       '**next word** the word straight after', 'Check the very next word')]),
   gapfill('gf', 'a or an?', [
     G('Jeff ate ___ orange.', 'an', '**an orange**'),
     G('There is ___ dog here!', 'a', '**a dog**'),
     G('I want ___ ice lolly.', 'an', '**an ice lolly**'),
     G('Mum made ___ pizza.', 'a', '**a pizza**'),
     G('We saw ___ elephant.', 'an', '**an elephant**')],
     opts=['a', 'an'], intro='Say it aloud, then tap.'),
   M('lc1', '**a owl** or **an owl**?', ['an owl', 'a owl'], 'an owl', 'Say both.', '**an owl**', shuffle=False),
   M('lc2', '___ tiger', ['a', 'an'], 'a', 'tiger starts with t.', '**a tiger**', shuffle=False),
   M('lc3', '___ insect', ['a', 'an'], 'an', 'insect starts with i.', '**an insect**', shuffle=False)], 'Check')),
 S('examples', 'Examples — watch me', ['Watch me fix my mistakes!'],
   'Ask: which word did Jeff look at to decide?', label([
   board('exboard', 'Worked examples', [
     C('Fix the mistake', ['a', 'egg', 'and', 'an', 'banana'], [
       B('Two mistakes are hiding in my breakfast!', 'point'),
       B('First, look at **a egg**.', 'think', {'hl': 1}, predict=P('**a egg** should be…', ['an egg', 'a egg'], 'an egg')),
       B('Egg starts with a vowel sound, so **an egg**.', 'point', [{'strike': 0}, {'swap': {'i': 0, 'text': 'an'}}]),
       B('Now look at **an banana**.', 'think', {'hl': 4}, predict=P('**an banana** should be…', ['a banana', 'an banana'], 'a banana')),
       B('Fixed — **an egg and a banana**!', 'celebrate', [{'strike': 3}, {'swap': {'i': 3, 'text': 'a'}}], 'an egg · a banana')],
       '**fix** change to the right word', 'Check each a/an'),
     C('Describing words', ['a', 'cake'], [
       B('**a cake** — consonant sound.', 'point', {'hl': 1}),
       B('Let me add the word **amazing**.', 'think', {'insert': {'at': 1, 'text': 'amazing', 'color': 'o'}}, predict=P('___ amazing cake', ['an', 'a'], 'an')),
       B('Now the next word is amazing, so **an**!', 'celebrate', [{'strike': 0}, {'swap': {'i': 0, 'text': 'an'}}], 'an amazing cake')],
       '**adjective** a describing word', 'New word? Check again!')]),
   SORT('exs', 'Drag each word: **a** or **an**?', AB,
     [('apple', 'an'), ('carrot', 'a'), ('igloo', 'an'), ('rabbit', 'a'), ('octopus', 'an'), ('lemon', 'a')],
     'Say “an apple”, “a carrot”…', 'an apple, an igloo, an octopus · a carrot, a rabbit, a lemon'),
   sentbuild('sb', 'Build the sentence', [
     SB(['Jeff', 'ate', 'an', 'enormous', 'cookie.'], '**an enormous** cookie', extra=['a']),
     SB(['I', 'saw', 'a', 'huge', 'octopus.'], '**a huge** octopus', extra=['an'])],
     intro='Tap the words in order.', jeff='One tile is a trick!'),
   M('e1', '___ ugly duckling', ['an', 'a'], 'an', 'ugly starts with u.', '**an ugly duckling**', shuffle=False),
   M('e2', '___ silly hat', ['a', 'an'], 'a', 'silly starts with s.', '**a silly hat**', shuffle=False)], 'Try it')),
 S('practice', 'Practice — read and fix', ['Read the story first, detective!'],
   'Let your child read aloud or tap 🔊. One question shows at a time.', [
   reader('read', 'The Runaway Egg', 'The Runaway Egg', [
     'On Monday, Jeff found **an** egg in his bakery.',
     'It was big and speckled. It was humming a little tune!',
     'Jeff grabbed **a** whisk and **an** apron. “Stop, egg!” he cried.',
     'Jeff ran after it in his fluffy slippers.',
     'The egg rolled under a table, past an old oven and out of the back door.',
     'Outside, a goose was waiting by the gate. She looked very cross.',
     'Jeff gave the egg back to her. The goose honked once. Jeff decided that meant “thank you”.'],
     [RQ('retrieve', 'What was the egg doing?', ['humming a tune', 'sitting in a box', 'cracking open'], 'humming a tune', 'It was **humming a little tune**.', para=2),
      RQ('retrieve', 'What did Jeff grab?', ['a whisk and an apron', 'a broom and a bucket', 'an egg cup'], 'a whisk and an apron', '**a whisk and an apron**', para=3),
      RQ('infer', 'Why was the goose cross?', ['Her egg had rolled away', 'It was raining', 'She was hungry'], 'Her egg had rolled away', 'It was **her** egg!', 'Who did Jeff give the egg to?', 7),
      RQ('vocab', '**speckled** means…', ['covered in tiny spots', 'very heavy', 'shiny gold'], 'covered in tiny spots', 'Tiny spots, like a bird’s egg.', 'Tap the dotted word.', 2)],
     glossary={'speckled': 'covered in tiny spots'}, intro='Read, then answer.'),
   spotfix('spot', 'Spot the mistake', [
     SF('Jeff baked a apple pie.', [2], 'an', '**an apple**'),
     SF('An goose honked.', [0], 'A', '**A goose**'),
     SF('I found a egg!', [2], 'an', '**an egg**'),
     SF('She ate an big bun.', [2], 'a', '**a big** bun')],
     intro='Tap the wrong word.'),
   M('p1', 'I need ___ new pencil.', ['a', 'an'], 'a', 'new starts with n.', '**a new pencil**', shuffle=False),
   M('p2', 'There is ___ insect on my sandwich!', ['a', 'an'], 'an', 'insect starts with i.', '**an insect** — yuck!', shuffle=False),
   ORD('p3', 'Put the words in order.', ['Jeff', 'ate', 'an', 'apricot.'], ['an', 'apricot.', 'Jeff', 'ate'], 'Start with who.', 'Jeff ate an apricot.'),
   M('p4', 'Which is right?', ['an ostrich and a camel', 'a ostrich and an camel'], 'an ostrich and a camel', 'Check each next word.', '**an ostrich and a camel**'),
   IN('p5', 'Type **a** or **an**: ___ elf', 'an', 'elf starts with e.', '**an elf**')]),
 S('exit', 'Exit — show what stuck', ['Last check — say each one aloud!'],
   'If unsure, say both versions aloud and pick the smoother one.', [
   M('x1', '**a orange** or **an orange**?', ['an orange', 'a orange'], 'an orange', 'Say both.', '**an orange**', shuffle=False),
   M('x2', 'Grandad has ___ allotment.', ['a', 'an'], 'an', 'allotment starts with a.', '**an allotment**', shuffle=False),
   M('x3', 'Tom rode ___ horse.', ['a', 'an'], 'a', 'You hear the h.', '**a horse**', shuffle=False),
   M('x4', 'Which is right?', ['an enormous ant', 'a enormous ant'], 'an enormous ant', 'Look at the next word.', '**an enormous ant**'),
   M('x5', 'Which word needs **an**?', ['umpire', 'table', 'sock'], 'umpire', 'Find the vowel sound.', '**an umpire**'),
   explain('say', 'Finish it aloud: “I use **an** when…”', 'I use **an** before a **vowel sound** — **an apple**. I use **a** before a **consonant sound** — **a cake**.',
     'Listen for “vowel sound”.', 'I use an when…')])]))

# ---------------- L002 ----------------
L.append(lesson(3, 2, "Choosing 'a' or 'an': trust your ears", GVP, 'applying it',
 'Silent h and sneaky u — your ears beat your eyes!',
 ['Applying it', 'an hour · a unicorn', '✏️ Grammar'], ('🦄', 'Sound Sleuth'), [
 S('start', 'Hello from Jeff', ['Welcome back — today the words try to trick us! 😈'],
   'Recap: vowel sound → an, consonant sound → a. Today: words where the letter and the sound don’t match.', [
   punctap('caps', 'Capital letters', [
     PT('an owl lives with jeff.', [0, 4], '**An** starts it. **Jeff** is a name.'),
     PT('on monday sam saw an eagle.', [0, 1, 3], '**On**, **Monday**, **Sam**'),
     PT('my friend ali has an ant.', [0, 2], '**My**, **Ali**')],
     intro='Tap words that need a capital.', kicker='🍪 Warm-up: punctuation tap'),
   M('s1', '**an elephant** or **a elephant**?', ['an elephant', 'a elephant'], 'an elephant', 'Say both.', '**an elephant**', shuffle=False),
   M('s2', 'Which word needs **a**?', ['robot', 'ant', 'owl'], 'robot', 'Find the consonant sound.', '**a robot**')]),
 S('learn', 'Learn — trust your ears', ['Press ▶ — your ears are the boss today!'],
   'The rule is about sounds, not letters. Say every word aloud together.', label([
   board('learnboard', 'Trust your ears', [
     C('The silent h', ['a', 'hour'], [
       B('**hour** starts with the letter h.', 'point', {'hl': 1}),
       B('Say it aloud: “our”.', 'think', predict=P('Do you hear the h?', ['No — it’s silent', 'Yes'], 'No — it’s silent')),
       B('Silent h means a vowel sound, so **an hour**!', 'celebrate', [{'strike': 0}, {'swap': {'i': 0, 'text': 'an'}}, {'tag': {'i': 1, 'text': 'silent h', 'color': 'o'}}], 'an hour')],
       '**silent letter** written, not said', 'Listen to the sound, not the letter'),
     C('The u that says “you”', ['an', 'unicorn'], [
       B('**unicorn** starts with the letter u.', 'point', {'hl': 1}),
       B('Say it slowly: “yoo-nicorn”.', 'think', predict=P('“yoo” is…', ['a consonant sound', 'a vowel sound'], 'a consonant sound')),
       B('So it’s **a unicorn** — sneaky!', 'celebrate', [{'strike': 0}, {'swap': {'i': 0, 'text': 'a'}}, {'tag': {'i': 1, 'text': '“yoo” sound', 'color': 'b'}}], 'a unicorn')],
       '**“yoo”** like the word you', '“yoo” → **a**'),
     C('One-eyed monster', ['___', 'one-eyed', 'monster'], [
       B('We say **one** like “wun”.', 'think', {'hl': 1}, predict=P('___ one-eyed monster', ['a', 'an'], 'a')),
       B('“w” is a consonant sound, so **a**!', 'celebrate', [{'swap': {'i': 0, 'text': 'a'}}, {'tag': {'i': 1, 'text': '“w” sound', 'color': 'b'}}], 'a one-eyed monster')],
       '**sound** what you hear', 'Ears beat eyes!')]),
   gapfill('gf', 'Trust your ears', [
     G('We waited ___ hour.', 'an', 'Silent h → **an hour**'),
     G('Jeff rode ___ unicorn.', 'a', '“yoo” → **a unicorn**'),
     G('It was ___ honest answer.', 'an', 'Silent h → **an honest** answer'),
     G('Mo wears ___ uniform.', 'a', '“yoo” → **a uniform**'),
     G('I need ___ umbrella.', 'an', '“um” → **an umbrella**')],
     opts=['a', 'an'], intro='Say it aloud, then tap.'),
   M('lc1', '**a hour** or **an hour**?', ['an hour', 'a hour'], 'an hour', 'Is the h silent?', '**an hour**', shuffle=False),
   M('lc2', '**an unicorn** or **a unicorn**?', ['a unicorn', 'an unicorn'], 'a unicorn', 'Say “yoo-nicorn”.', '**a unicorn**', shuffle=False),
   M('lc3', '___ honest boy', ['an', 'a'], 'an', 'The h is silent.', '**an honest** boy', shuffle=False)], 'Check')),
 S('examples', 'Examples — watch me', ['Watch me listen for the h!'],
   'Ask: why is it “an hour” but “a huge cake”?', label([
   board('exboard', 'Worked examples', [
     C('Hear the h?', ['a', 'hour', 'and', 'an', 'huge', 'cake'], [
       B('Two mistakes that look the same!', 'point'),
       B('First, look at **a hour**.', 'think', {'hl': 1}, predict=P('**a hour** should be…', ['an hour', 'a hour'], 'an hour')),
       B('Silent h, so **an hour**.', 'point', [{'strike': 0}, {'swap': {'i': 0, 'text': 'an'}}]),
       B('Now say **huge** — I hear the h!', 'think', {'hl': 4}, predict=P('**an huge cake** should be…', ['a huge cake', 'an huge cake'], 'a huge cake')),
       B('Fixed — **an hour** and **a huge cake**!', 'celebrate', [{'strike': 3}, {'swap': {'i': 3, 'text': 'a'}}], 'an hour · a huge cake')],
       '**silent h** hour, honest', 'Can you hear the h?'),
     C('A wise owl', ['an', 'owl'], [
       B('**an owl** — vowel sound.', 'point', {'hl': 1}),
       B('Let me add the word **wise**.', 'think', {'insert': {'at': 1, 'text': 'wise', 'color': 'o'}}, predict=P('___ wise owl', ['a', 'an'], 'a')),
       B('Wise starts with w, so **a wise owl**!', 'celebrate', [{'strike': 0}, {'swap': {'i': 0, 'text': 'a'}}], 'a wise owl')],
       '**adjective** describing word', 'New next word? Check again')]),
   SORT('exs', 'Drag each word: **a** or **an**?', AB,
     [('hour', 'an'), ('unicorn', 'a'), ('umbrella', 'an'), ('hat', 'a'), ('honest', 'an'), ('uniform', 'a')],
     'Listen to the first sound.', 'an hour, an umbrella, an honest · a unicorn, a hat, a uniform'),
   sentbuild('sb', 'Build the sentence', [
     SB(['It', 'took', 'an', 'hour', 'to', 'find', 'a', 'unicorn.'], '**an hour**, **a unicorn**'),
     SB(['A', 'wise', 'owl', 'saw', 'an', 'ant.'], '**A wise owl**, **an ant**', extra=['An'])],
     intro='Tap the words in order.'),
   M('e1', '___ honest mistake', ['an', 'a'], 'an', 'Silent h.', '**an honest mistake**', shuffle=False),
   M('e2', '___ huge hippo', ['a', 'an'], 'a', 'Can you hear the h?', '**a huge hippo**', shuffle=False)], 'Try it')),
 S('practice', 'Practice — read and fix', ['Read the story, then be a word detective!'],
   'Ask “how do you know?” after the clue question.', [
   reader('read', 'Sparkle Gets a Job', 'Sparkle Gets a Job', [
     'Every day, a unicorn called Sparkle trotted past Jeff’s bakery.',
     'One morning she sighed. “I want **a** job,” she said. “**A** useful job!”',
     'Jeff thought for **an** hour. Then he had an idea.',
     '“You can decorate my cakes!” he said. Sparkle was so excited that her mane turned pink.',
     'Her horn was perfect for making holes in doughnuts.',
     'By lunchtime she had made a hundred doughnuts, a giant trifle and a wobbly jelly.',
     '“That is an honest day’s work,” said Jeff. He brushed glitter off his moustache.'],
     [RQ('retrieve', 'What did Sparkle want?', ['a useful job', 'a new horn', 'a doughnut'], 'a useful job', '“**A useful job!**”', para=2),
      RQ('retrieve', 'How long did Jeff think?', ['an hour', 'a minute', 'all day'], 'an hour', 'He thought for **an hour**.', para=3),
      RQ('infer', 'How did Sparkle feel about the job?', ['excited', 'bored', 'scared'], 'excited', 'Her mane turned pink!', 'What happened to her mane?', 4),
      RQ('grammar', 'Why **a useful job**, not **an useful job**?', ['useful starts with a “yoo” sound', 'job starts with j', 'useful is short'], 'useful starts with a “yoo” sound', '“yoo” → **a**', para=2)],
     glossary={'trotted': 'walked with quick little steps'}, intro='Read, then answer.'),
   spotfix('spot', 'Spot the mistake', [
     SF('We waited a hour.', [2], 'an', '**an hour**'),
     SF('An unicorn ate my homework!', [0], 'A', '**A unicorn**'),
     SF('That is a honest answer.', [2], 'an', '**an honest** answer'),
     SF('Jeff wore an huge hat.', [2], 'a', '**a huge** hat')],
     intro='Tap the wrong word.'),
   M('p1', 'Which is right?', ['an hour for a unicorn', 'a hour for an unicorn'], 'an hour for a unicorn', 'Silent h… and “yoo”.', '**an hour**, **a unicorn**'),
   M('p2', 'Mia gave ___ honest reply.', ['an', 'a'], 'an', 'Silent h.', '**an honest** reply', shuffle=False),
   M('p3', 'Which word needs **a**?', ['uniform', 'umbrella', 'hour'], 'uniform', 'Find the “yoo” sound.', '**a uniform**'),
   IN('p4', 'Type **a** or **an**: ___ old sock', 'an', 'old starts with o.', '**an old sock**'),
   M('p5', 'Fix **an useful tool**.', ['a useful tool', 'an useful tool'], 'a useful tool', 'Say “yoo-sful”.', '**a useful tool**', shuffle=False)]),
 S('exit', 'Exit — show what stuck', ['Last check — ears on!'],
   'Tricky words: hour, honest (an) · unicorn, uniform, useful, one (a).', [
   M('x1', 'The film lasted ___ hour.', ['an', 'a'], 'an', 'Silent h.', '**an hour**', shuffle=False),
   M('x2', 'Jeff drew ___ unicorn.', ['a', 'an'], 'a', '“yoo” sound.', '**a unicorn**', shuffle=False),
   M('x3', '**a huge egg** or **an huge egg**?', ['a huge egg', 'an huge egg'], 'a huge egg', 'Can you hear the h?', '**a huge egg**', shuffle=False),
   M('x4', '**an old owl** or **a old owl**?', ['an old owl', 'a old owl'], 'an old owl', 'old starts with o.', '**an old owl**', shuffle=False),
   M('x5', 'Why **an hour**?', ['The h is silent', 'hour is long', 'h is a vowel'], 'The h is silent', 'Say it aloud.', 'Silent h → **an**'),
   explain('say', 'Finish it aloud: “To pick a or an, I…”', 'I **say the next word** and listen to its first **sound**. Vowel sound → **an hour**. Consonant sound → **a unicorn**.',
     'Listen for “sound”, not “letter”.', 'To pick a or an, I…')])]))

# ---------------- L003 ----------------
L.append(lesson(3, 3, 'Adding vowel suffixes to longer words', SPELL, 'first steps',
 'Clap it, check it, double it! 🥁',
 ['First steps', '-ing · -ed · -er', '🔤 Spelling'], ('🥁', 'Beat Speller'), [
 S('start', 'Hello from Jeff', ['Today every word has a beat — get clapping! 🥁'],
   'Recap: hop → hopping. Today: longer words, where the loud beat decides.', [
   classify('vstart', 'Vowel start?', ['vowel start', 'consonant start'], [
     ('-ing', 'vowel start', '**-ing** starts with i'), ('-ful', 'consonant start', '**-ful** starts with f'),
     ('-ed', 'vowel start', '**-ed** starts with e'), ('-ly', 'consonant start', '**-ly** starts with l'), ('-er', 'vowel start', '**-er** starts with e')],
     jeff='A **suffix** is an ending.'),
   M('s1', '**jump** + **ing**', ['jumping', 'jumpping'], 'jumping', 'Just add.', '**jumping**', shuffle=False),
   M('s2', '**hop** + **ed**', ['hopped', 'hoped'], 'hopped', 'Double the p.', '**hopped**', shuffle=False)]),
 S('learn', 'Learn — double or not?', ['Press ▶ and clap along!'],
   'Clap each word together: be-GIN, GAR-den. The loud beat is the key.', label([
   board('learnboard', 'Double or not?', [
     C('Short words', ['hop', '+', 'ing'], [
       B('Remember **hop** + **ing**?', 'point', {'hl': 0}, predict=P('**hop** + **ing** =', ['hopping', 'hoping'], 'hopping')),
       B('We double the p to make **hopping**!', 'celebrate', [{'swap': {'i': 0, 'text': 'hopp', 'color': 'o'}}, {'join': {'i': 0, 'n': 3, 'text': 'hopping'}}], 'hop → hopping')],
       '**suffix** an ending', 'Short word → double'),
     C('Loud beat at the end', ['begin', '+', 'ing'], [
       B('Clap **begin** with me: be-**GIN**!', 'point', [{'split': {'i': 0, 'parts': ['be', 'gin'], 'colors': ['w', 'y']}}, {'tag': {'i': 1, 'text': 'loud beat', 'color': 'y'}}]),
       B('The loud beat is at the end.', 'think', predict=P('**begin** + **ing** =', ['beginning', 'begining'], 'beginning')),
       B('Double the n — **beginning**!', 'celebrate', [{'swap': {'i': 1, 'text': 'ginn', 'color': 'o'}}, {'join': {'i': 0, 'n': 4, 'text': 'beginning'}}], 'begin → beginning')],
       '**syllable** a beat in a word', 'Loud beat at the end → **double**'),
     C('Loud beat at the start', ['garden', '+', 'ing'], [
       B('Clap **garden**: **GAR**-den.', 'point', [{'split': {'i': 0, 'parts': ['gar', 'den'], 'colors': ['y', 'w']}}, {'tag': {'i': 0, 'text': 'loud beat', 'color': 'y'}}]),
       B('The loud beat is at the start.', 'think', predict=P('**garden** + **ing** =', ['gardening', 'gardenning'], 'gardening')),
       B('No double — just add **ing**!', 'celebrate', {'join': {'i': 0, 'n': 4, 'text': 'gardening'}}, 'garden → gardening')],
       '**stress** the loud beat', 'Loud beat at the start → **just add**')]),
   classify('dbl', 'Double or just add?', ['double', 'just add'], [
     ('begin + ing', 'double', 'be-**GIN** → beginning'), ('garden + er', 'just add', '**GAR**-den → gardener'),
     ('forget + ing', 'double', 'for-**GET** → forgetting'), ('limit + ed', 'just add', '**LIM**-it → limited'), ('prefer + ed', 'double', 'pre-**FER** → preferred')],
     kicker='🥁 Clap and sort', jeff='Clap each one first!'),
   M('lc1', '**forget** + **ing**', ['forgetting', 'forgeting'], 'forgetting', 'for-GET', '**forgetting**', shuffle=False),
   M('lc2', '**prefer** + **ed**', ['preferred', 'prefered'], 'preferred', 'pre-FER', '**preferred**', shuffle=False),
   M('lc3', 'Clap **garden**. Where is the loud beat?', ['at the start', 'at the end'], 'at the start', 'GAR-den', 'At the start!', shuffle=False)], 'Check')),
 S('examples', 'Examples — watch me', ['Watch me clap, check and spell!'],
   'Notice Jeff claps first every time.', label([
   board('exboard', 'Worked examples', [
     C('forgotten', ['forgot', '+', 'en'], [
       B('Clap it: for-**GOT**.', 'point', [{'split': {'i': 0, 'parts': ['for', 'got'], 'colors': ['w', 'y']}}, {'tag': {'i': 1, 'text': 'loud beat', 'color': 'y'}}], predict=P('Which is right?', ['forgotten', 'forgoten'], 'forgotten')),
       B('Double the t — I’ve **forgotten** my rolling pin again!', 'celebrate', [{'swap': {'i': 1, 'text': 'gott', 'color': 'o'}}, {'join': {'i': 0, 'n': 4, 'text': 'forgotten'}}], 'forgot → forgotten')],
       '**-en** a vowel ending', 'Clap → check → spell'),
     C('limited', ['limit', '+', 'ed'], [
       B('Clap it: **LIM**-it.', 'point', [{'split': {'i': 0, 'parts': ['lim', 'it'], 'colors': ['y', 'w']}}, {'tag': {'i': 0, 'text': 'loud beat', 'color': 'y'}}], predict=P('Which is right?', ['limited', 'limitted'], 'limited')),
       B('Just add — cookies are **limited** to three!', 'celebrate', {'join': {'i': 0, 'n': 4, 'text': 'limited'}}, 'limit → limited')],
       '**unstressed** a quiet beat', 'Quiet last beat → just add')]),
   SORT('exs', 'Adding **-ing**: double or just add?', DA,
     [('begin', 'dbl'), ('forget', 'dbl'), ('prefer', 'dbl'), ('garden', 'add'), ('limit', 'add'), ('visit', 'add')],
     'Clap each word.', 'Double: begin, forget, prefer · Just add: garden, limit, visit'),
   sentbuild('sb', 'Build the sentence', [
     SB(['I', 'am', 'beginning', 'to', 'like', 'gardening.'], '**beginning**, **gardening**', extra=['begining']),
     SB(['Jeff', 'has', 'forgotten', 'his', 'hat.'], '**forgotten**', extra=['forgoten'])],
     intro='Tap the words in order.', jeff='Leave the misspelt tile!'),
   M('e1', '**visit** + **ed**', ['visited', 'visitted'], 'visited', 'VIS-it', '**visited**', shuffle=False),
   M('e2', 'Which is spelt right?', ['beginner', 'beginer', 'begginer'], 'beginner', 'be-GIN + er', '**beginner**')], 'Try it')),
 S('practice', 'Practice — read and fix', ['Read Jeff’s diary, then hunt for spellings!'],
   'A diary uses I and my, with days as headings.', [
   reader('read', 'Jeff’s Gardening Diary', 'Jeff’s Gardening Diary', [
     '**Monday:** I am a **beginner** at gardening. How hard can it be?',
     'I planted forty carrot seeds. Then I sang to them and told them a joke about a pea.',
     '**Wednesday:** Disaster! I had **forgotten** to shut the gate.',
     'A rabbit visited my garden and nibbled the lettuce. I think he **preferred** my lettuce to his own.',
     '**Friday:** My carrots are **beginning** to grow! Tiny green shoots are popping up.',
     'The rabbit and I are now friends. He only eats one lettuce a day.'],
     [RQ('retrieve', 'How many seeds did Jeff plant?', ['forty', 'four', 'fourteen'], 'forty', '**forty** carrot seeds', para=2),
      RQ('infer', '“How hard can it be?” Jeff thinks gardening is…', ['easy', 'very hard', 'boring'], 'easy', 'He thinks it’s easy — then disaster!', 'Is he really asking?', 1),
      RQ('vocab', '**shoots** means…', ['little new stems', 'kicks at a goal', 'photos'], 'little new stems', 'Tiny green **shoots** grow up.', 'What is tiny and green?', 5),
      RQ('spell', 'Which word doubled its last letter?', ['preferred', 'visited', 'nibbled'], 'preferred', 'pre-**FER** → preferred', 'Clap each word.', 4)],
     glossary={'disaster': 'something that goes very wrong'}, intro='Read, then answer.'),
   spotfix('spot', 'Spot the spelling mistake', [
     SF('Jeff is begining a hobby.', [2], 'beginning', 'be-**GIN** → beginning'),
     SF('I have forgoten my lunch!', [2], 'forgotten', 'for-**GOT** → forgotten'),
     SF('We are gardenning today.', [2], 'gardening', '**GAR**-den → gardening'),
     SF('She prefered the red one.', [1], 'preferred', 'pre-**FER** → preferred')],
     intro='Tap the misspelt word.'),
   M('p1', 'Jeff ___ cake to biscuits.', ['preferred', 'prefered'], 'preferred', 'pre-FER', '**preferred**', shuffle=False),
   M('p2', 'Careful — **-ful** starts with f! **forget** + **ful**', ['forgetful', 'forgettful'], 'forgetful', 'Only vowel endings double.', '**forgetful**', shuffle=False),
   IN('p3', 'Type **begin** + **ing**.', 'beginning', 'be-GIN: double the n.', '**beginning**'),
   M('p4', 'Why double the t in **forgetting**?', ['Loud beat at the end', 'All words double', 't is a vowel'], 'Loud beat at the end', 'Clap for-GET.', 'for-**GET** → double'),
   M('p5', 'Which is spelt right?', ['gardener', 'gardenner', 'gardner'], 'gardener', 'GAR-den', '**gardener**')]),
 S('exit', 'Exit — show what stuck', ['Last check — clap, check, spell!'],
   'If unsure, clap the word together and find the loud beat.', [
   M('x1', '**begin** + **er**', ['beginner', 'beginer'], 'beginner', 'be-GIN', '**beginner**', shuffle=False),
   M('x2', '**limit** + **ed**', ['limited', 'limitted'], 'limited', 'LIM-it', '**limited**', shuffle=False),
   M('x3', '**forgot** + **en**', ['forgotten', 'forgoten'], 'forgotten', 'for-GOT', '**forgotten**', shuffle=False),
   M('x4', 'Which one doubles before **-ing**?', ['begin', 'garden', 'visit'], 'begin', 'Loud beat at the end?', '**beginning**'),
   IN('x5', 'Type **prefer** + **ed**.', 'preferred', 'pre-FER: double the r.', '**preferred**'),
   explain('say', 'Finish it aloud: “I double the last letter when…”', 'I double it when the **loud beat is at the end** — **begin → beginning**. If the loud beat is at the start, I **just add** — **garden → gardening**.',
     'Listen for “loud beat at the end”.', 'I double the last letter when…')])]))

# ---------------- L004 ----------------
L.append(lesson(3, 4, 'Adding vowel suffixes: the three checks', SPELL, 'guided practice',
 'Three quick checks — then spell like a pro!',
 ['Guided practice', 'admitted · happened', '🔤 Spelling'], ('🔁', 'Double Detective'), [
 S('start', 'Hello from Jeff', ['Welcome back — today we learn three magic checks! 🥁'],
   'Three checks: vowel ending? Loud beat at the end? One vowel + one consonant at the end? All yes → double.', [
   classify('beat', 'Where is the loud beat?', ['at the END', 'at the START'], [
     ('begin', 'at the END', 'be-**GIN**'), ('garden', 'at the START', '**GAR**-den'), ('admit', 'at the END', 'ad-**MIT**'),
     ('happen', 'at the START', '**HAP**-pen'), ('open', 'at the START', '**O**-pen')],
     jeff='Clap each word!'),
   M('s1', '**begin** + **ing**', ['beginning', 'begining'], 'beginning', 'be-GIN', '**beginning**', shuffle=False),
   M('s2', 'Which word just adds **-ed**?', ['garden', 'admit', 'forget'], 'garden', 'Loud beat at the start?', '**gardened**')]),
 S('learn', 'Learn — three checks', ['Press ▶ — three yeses means double!'],
   'Check 1: vowel ending? Check 2: loud beat at the end? Check 3: one vowel + one consonant?', label([
   board('learnboard', 'Three checks', [
     C('Three yeses', ['admit', '+', 'ed'], [
       B('Check 1 — does **-ed** start with a vowel?', 'point', {'hl': 2}, predict=P('Vowel start?', ['Yes', 'No'], 'Yes')),
       B('Check 2 — clap it: ad-**MIT**.', 'think', [{'split': {'i': 0, 'parts': ['ad', 'mit'], 'colors': ['w', 'y']}}], predict=P('Loud beat at the end?', ['Yes', 'No'], 'Yes')),
       B('Check 3 — it ends **i** + **t**, so yes!', 'point', [{'tag': {'i': 1, 'text': 'i + t ✓', 'color': 'g'}}]),
       B('Three yeses — **admitted**!', 'celebrate', [{'swap': {'i': 1, 'text': 'mitt', 'color': 'o'}}, {'join': {'i': 0, 'n': 4, 'text': 'admitted'}}], 'admit → admitted')],
       '**3 checks** vowel? beat? one + one?', 'Three yeses → **double**'),
     C('Check 2 says no', ['happen', '+', 'ed'], [
       B('Clap it: **HAP**-pen.', 'think', [{'split': {'i': 0, 'parts': ['hap', 'pen'], 'colors': ['y', 'w']}}], predict=P('Loud beat at the end?', ['No', 'Yes'], 'No')),
       B('One no is enough — **happened**!', 'celebrate', {'join': {'i': 0, 'n': 4, 'text': 'happened'}}, 'happen → happened')],
       '**quiet beat** unstressed', 'Any no → just add'),
     C('Check 3 says no', ['appear', '+', 'ing'], [
       B('Clap it: ap-**PEAR** — loud beat at the end.', 'think', [{'split': {'i': 0, 'parts': ['ap', 'pear'], 'colors': ['w', 'y']}}]),
       B('But look — **e** and **a** are two vowels!', 'point', [{'tag': {'i': 1, 'text': 'two vowels', 'color': 'p'}}], predict=P('Double?', ['No', 'Yes'], 'No')),
       B('Just add — **appearing**!', 'celebrate', {'join': {'i': 0, 'n': 4, 'text': 'appearing'}}, 'appear → appearing')],
       '**vowels** a e i o u', 'Two vowels → just add')]),
   gapfill('gf', 'Pick the right spelling', [
     G('Jeff ___ he ate it.', 'admitted', 'ad-**MIT** → admitted', opts=['admitted', 'admited']),
     G('Something odd ___.', 'happened', '**HAP**-pen → happened', opts=['happened', 'happenned']),
     G('The shop is ___ now.', 'opening', '**O**-pen → opening', opts=['opening', 'openning']),
     G('A rainbow ___.', 'appeared', 'Two vowels → appeared', opts=['appeared', 'appearred'])],
     intro='Do the checks, then tap.'),
   M('lc1', '**regret** + **ing**', ['regretting', 'regreting'], 'regretting', 're-GRET', '**regretting**', shuffle=False),
   M('lc2', '**offer** + **ed**', ['offered', 'offerred'], 'offered', 'OF-fer', '**offered**', shuffle=False),
   M('lc3', 'Why doesn’t **appear** double?', ['two vowels: ea', 'quiet last beat', '-ing has no vowel'], 'two vowels: ea', 'Look before the r.', 'Check 3: two vowels')], 'Check')),
 S('examples', 'Examples — watch me', ['Watch me do all three checks!'],
   'Ask your child to say the three checks with Jeff.', label([
   board('exboard', 'Worked examples', [
     C('occurred', ['occur', '+', 'ed'], [
       B('Clap it: oc-**CUR** — it ends **u** + **r**.', 'think', [{'split': {'i': 0, 'parts': ['oc', 'cur'], 'colors': ['w', 'y']}}], predict=P('Which is right?', ['occurred', 'occured'], 'occurred')),
       B('Three yeses — **occurred** has two r’s!', 'celebrate', [{'swap': {'i': 1, 'text': 'curr', 'color': 'o'}}, {'join': {'i': 0, 'n': 4, 'text': 'occurred'}}], 'occur → occurred')],
       '**occur** to happen', 'Three yeses → double'),
     C('entered', ['enter', '+', 'ed'], [
       B('Clap it: **EN**-ter.', 'think', [{'split': {'i': 0, 'parts': ['en', 'ter'], 'colors': ['y', 'w']}}], predict=P('Which is right?', ['entered', 'enterred'], 'entered')),
       B('Just add — I **entered** a cake contest and lost to a goose!', 'celebrate', {'join': {'i': 0, 'n': 4, 'text': 'entered'}}, 'enter → entered')],
       '**stress** the loud beat', 'Check 2 says no → just add')]),
   SORT('exs', 'Adding **-ed**: double or just add?', DA,
     [('admit', 'dbl'), ('regret', 'dbl'), ('occur', 'dbl'), ('happen', 'add'), ('offer', 'add'), ('appear', 'add')],
     'Do the three checks.', 'Double: admit, regret, occur · Just add: happen, offer, appear'),
   sentbuild('sb', 'Build the sentence', [
     SB(['Something', 'odd', 'occurred', 'today.'], '**occurred**', extra=['occured']),
     SB(['Jeff', 'opened', 'the', 'oven.'], '**opened**', extra=['openned'])],
     intro='Tap the words in order.', jeff='Leave the misspelt tile!'),
   M('e1', '**upset** + **ing**', ['upsetting', 'upseting'], 'upsetting', 'up-SET', '**upsetting**', shuffle=False),
   M('e2', '**visit** + **or**', ['visitor', 'visittor'], 'visitor', 'VIS-it', '**visitor**', shuffle=False)], 'Try it')),
 S('practice', 'Practice — read and fix', ['Read the news report, detective!'],
   'A news report tells who, what, when and where.', [
   reader('read', 'The Missing Muffins', 'The Missing Muffins', [
     'Something strange **occurred** at Jeff’s bakery last night.',
     'When Jeff **opened** the shop at seven o’clock, twelve blueberry muffins had vanished! Only a trail of crumbs was left.',
     '“I forgot to lock the window,” Jeff **admitted**. He followed a trail of crumbs up a tall oak tree.',
     'At the top sat a squirrel with purple cheeks. It **appeared** to be smiling.',
     'It had blue crumbs on its whiskers.',
     'Jeff is now **offering** a muffin to anyone who can teach squirrels good manners.'],
     [RQ('retrieve', 'How many muffins vanished?', ['twelve', 'two', 'twenty'], 'twelve', '**twelve** blueberry muffins', para=2),
      RQ('infer', 'Why were the squirrel’s cheeks purple?', ['It ate the muffins', 'It was cold', 'It was angry'], 'It ate the muffins', 'Blueberries are purple!', 'What colour are blueberries?', 4),
      RQ('vocab', '**vanished** means…', ['disappeared', 'burned', 'grew'], 'disappeared', 'Gone — disappeared!', para=2),
      RQ('predict', 'What will Jeff do tonight?', ['Lock the window', 'Leave muffins out', 'Buy a squirrel'], 'Lock the window', 'He forgot to lock it last night.', 'What did Jeff forget?', 3)],
     glossary={'trail': 'a line of marks to follow'}, intro='Read, then answer.'),
   punctap('stops', 'Full stops', [
     PT('Jeff began to panic The oven was smoking', [3, 7], 'Two sentences, two full stops.', kind='mark', mark='.'),
     PT('The squirrel admitted nothing It just smiled', [3, 6], 'Two sentences, two full stops.', kind='mark', mark='.')],
     intro='Tap where the full stops go.', kicker='👆 Punctuation tap'),
   spotfix('spot', 'Spot the spelling mistake', [
     SF('Something odd occured.', [2], 'occurred', 'oc-**CUR** → occurred'),
     SF('Jeff admited it.', [1], 'admitted', 'ad-**MIT** → admitted'),
     SF('The door openned!', [2], 'opened', '**O**-pen → opened'),
     SF('What happenned next?', [1], 'happened', '**HAP**-pen → happened')],
     intro='Tap the misspelt word.'),
   M('p1', 'I ___ telling that joke.', ['regretted', 'regreted'], 'regretted', 're-GRET', '**regretted**', shuffle=False),
   ORD('p2', 'Put the checks in order.', ['vowel ending?', 'loud beat at the end?', 'one vowel + one consonant?', 'double!'],
       ['one vowel + one consonant?', 'double!', 'vowel ending?', 'loud beat at the end?'], 'Ending, beat, letters.', 'Ending, beat, letters — double!'),
   IN('p3', 'Type **occur** + **ing**.', 'occurring', 'oc-CUR: double the r.', '**occurring**'),
   M('p4', 'Which is spelt **wrong**?', ['offerred', 'opened', 'admitted'], 'offerred', 'Clap OF-fer.', '**offered** has one r'),
   M('p5', '**garden** + **er**', ['gardener', 'gardenner'], 'gardener', 'GAR-den', '**gardener**', shuffle=False)]),
 S('exit', 'Exit — show what stuck', ['Last check — three checks every time!'],
   'Revisit if needed: admitted, occurred (double) · happened, offered (just add).', [
   M('x1', '**admit** + **ing**', ['admitting', 'admiting'], 'admitting', 'ad-MIT', '**admitting**', shuffle=False),
   M('x2', '**open** + **er**', ['opener', 'openner'], 'opener', 'O-pen', '**opener**', shuffle=False),
   M('x3', '**occur** + **ed**', ['occurred', 'occured'], 'occurred', 'oc-CUR', '**occurred**', shuffle=False),
   M('x4', 'Which does **NOT** double?', ['happen', 'regret', 'admit'], 'happen', 'Loud beat at the start?', '**happened**'),
   IN('x5', 'Type **regret** + **ed**.', 'regretted', 're-GRET: double the t.', '**regretted**'),
   explain('say', 'Finish it aloud: “My three checks are…”', 'Does the **ending start with a vowel**? Is the **loud beat at the end**? Does it end **one vowel + one consonant**? All yes → **double**!',
     'Listen for all three checks.', 'My three checks are…')])]))

if __name__ == '__main__':
    from kit import write_lesson
    for l in L: print(write_lesson(l))
