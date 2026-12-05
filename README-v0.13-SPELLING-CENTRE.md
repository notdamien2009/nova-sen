# Spelling Centre (practice and test)

Child-facing page at **/spelling**. Practice (Look, Say, Cover, Write, Check) and Test, with results saved per learner.

The lists start with gentle phonics, in short sets of 4 to 6 words, so they are right for little children and SEN learners who may be working below their age. Harder school-year lists are later levels, chosen by a grown-up or reached by moving on.

## Files
- `public/spelling-centre.html`, `spelling-centre.js` and `spelling-centre.css` — the page (uses the site's own styles, teddy art and display modes)
- `public/spelling-lists.js` — word lists
- `public/spelling-core.js` — checking, scoring, per-learner progress, timetable hook, My Progress section
- `tests/spelling-centre.test.mjs` — list data and scoring/progress tests
- Registered in `server.mjs` (route + allow-list), `scripts/build-vercel.mjs`, `vercel.json` (`/spelling` rewrite) and `tests/vercel-build.test.mjs`. `public/app.js` only gained a small Spelling section in My Progress (end of file + one call in `progress()`).

## Word-list sources
- **Letters and Sounds: Principles and Practice of High Quality Phonics** (Department for Education and Skills, 2007), Open Government Licence v3.0. This is the structure of Levels 1 to 5 and the tricky-word order.
- **National curriculum in England, English Appendix 1: Spelling** (Department for Education, 2013), Open Government Licence v3.0. Year 1 and Year 2 common exception words, and the Years 3-4 and 5-6 statutory lists, kept as later "School year lists".
- Everyday words are useful life-skills spellings chosen by Golden Steps (not a statutory list).
- Example sentences are written by Golden Steps (not from the DfE).

Mr/Mrs and a "my name" placeholder are left out. Sets hold 4-6 words and keep list order.

## Level structure

| Group | List | Sets | Words |
|---|---|---|---|
| Phonics steps | Level 1: First sounds (VC and CVC, letters in Letters and Sounds order) | 6 | 32 |
| Phonics steps | Level 2: More short words (CVC, all short vowels) | 6 | 35 |
| Phonics steps | Level 3: Two letters, one sound (ff ll ss ck, sh ch th ng) | 6 | 35 |
| Phonics steps | Level 4: Long vowel sounds (ai ee igh oa oo ar or ur ow oi er) | 12 | 68 |
| Phonics steps | Level 5: Longer short-vowel words (CVCC and CCVC) | 6 | 30 |
| Tricky words | Tricky words (Letters and Sounds order) | 6 | 32 |
| Everyday words | Family, signs, days and colours | 8 | 36 |
| School year lists | Year 1 common exception words | 8 | 45 |
| School year lists | Year 2 common exception words | 11 | 62 |
| School year lists | Years 3 and 4 statutory list | 18 | 108 |
| School year lists | Years 5 and 6 statutory list | 18 | 104 |

## How it works
- Everyone starts at Level 1 (First sounds). The default is not taken from the learner's school year, because many SEN learners work below their age. A grown-up can pick any list or set under "Choose a word list", which is grouped into Phonics steps, Tricky words, Everyday words and School year lists.
- **Find my level** (in the grown-up settings) is a short check of 5 words from a level. A score of 4 or more offers the next phonics step (up to Tricky words). It never jumps on its own to a school year list.
- Practice: hear the word (Web Speech, en-GB; short words are said slowly, and once more so they are clear). Nothing plays on load. Optional letter keyboard. Hints: first letter, then sound it out (for example sh · i · p), then letter tiles. Gentle letter-by-letter check, unlimited tries, "come back later" option.
- Test: hear the word (and a short sentence). Type it, with no feedback until the end, then "You got 7 of 10", words to practise again and a "Practise these" button. Missed words go to a "needs practice" set.
- Passing (80% or more) the learner's current set moves on to the next set in order; otherwise the same set stays.
- Without speech support the page shows the word briefly instead.
- Older "Starter" progress is moved onto Level 1.

## Saved data
`profile.spelling` on the active learner in `nova-sen:family:v2` (list, current set per list, per-set practice/test records, needs-practice words, last 50 results). Each finished round also adds a factual event (`type:'spelling'`, `status:'finished'`, `itemId:'spelling:<setId>'`) to `profile.days[date].events`, so it shows in My Progress and the activity record.

## Timetable hook (Golden Steps step "Spelling")
- Open `/spelling?mode=practice` (or `mode=test`) — opens the learner's next/current set straight away. Optional: `&list=p2`, `&set=p2-3`, `&words=needs`, `&return=/my-day` (adds a "Back to my routine" button).
- `import {nextForTimetable} from '/spelling-core.js'` → `nextForTimetable(profile, 'practice')` returns `{listId,setId,label,mode,url,completeEvent,summary}`. On the page itself: `window.NovaSpelling.next()`.
- Completion: when a practice round or test finishes the page fires `window.dispatchEvent(new CustomEvent('nova:spelling-complete',{detail}))` and `postMessage({type:'nova:spelling-complete',detail})` to `window.opener` / `window.parent`. `detail` = `{learnerId, mode, listId, setId, setName, score, total, passed, advanced, nextSetId, at}` (`passed` is `null` for practice).
