# Spelling Centre (practice and test)

Child-facing page at **/spelling**. Practice (Look, Say, Cover, Write, Check) and Test, with results saved per learner.

## Files
- `public/spelling-centre.html`, `spelling-centre.js`, `spelling-centre.css` - the page (uses the site's own styles, teddy art and display modes)
- `public/spelling-lists.js` - word lists
- `public/spelling-core.js` - checking, scoring, per-learner progress, timetable hook, My Progress section
- `tests/spelling-centre.test.mjs` - list data and scoring/progress tests
- Registered in `server.mjs` (route + allow-list), `scripts/build-vercel.mjs`, `vercel.json` (`/spelling` rewrite) and `tests/vercel-build.test.mjs`. `public/app.js` only gained a small Spelling section in My Progress (end of file + one call in `progress()`).

## Word-list source
National curriculum in England, *English Appendix 1: Spelling* (Department for Education, 2013), Open Government Licence v3.0:
Year 1 common exception words (45), Year 2 common exception words (62), Years 3-4 statutory list (108 incl. listed variants), Years 5-6 statutory list (104 incl. listed variants).
Mr/Mrs and the "other examples" (days, numbers) are left out. The three **Starter** sets (24 words) are simple sound-it-out words chosen by Golden Steps, not from the statutory lists. Example sentences are written by Golden Steps and exist for Year 1, Year 2 and Starter words only.
Sets hold 5-10 words and keep the list order.

## How it works
- Default list comes from the learner's English level (1 = Year 1, 2 = Year 2, 3-4 = Years 3-4, 5-6 = Years 5-6). A grown-up can change the list and set under "Choose a word list".
- Practice: hear the word (Web Speech, en-GB, slow), cover, type (optional letter keyboard, hint: first letter then letter tiles), gentle letter-by-letter check, unlimited tries, "come back later" option. No audio plays on load.
- Test: hear the word (and sentence where there is one), type, no feedback until the end, then "You got 7 of 10", words to practise again and a "Practise these" button. Missed words go to a "needs practice" set.
- Passing (80%+) the learner's current set moves on to the next set in order; otherwise the same set stays.
- Without speech support the page shows the word briefly instead.

## Saved data
`profile.spelling` on the active learner in `nova-sen:family:v2` (list, current set per list, per-set practice/test records, needs-practice words, last 50 results). Each finished round also adds a factual event (`type:'spelling'`, `status:'finished'`, `itemId:'spelling:<setId>'`) to `profile.days[date].events`, so it shows in My Progress and the activity record.

## Timetable hook (Golden Steps step "Spelling")
- Open `/spelling?mode=practice` (or `mode=test`) - opens the learner's next/current set straight away. Optional: `&list=y2`, `&set=y2-3`, `&words=needs`, `&return=/my-day` (adds a "Back to my routine" button).
- `import {nextForTimetable} from '/spelling-core.js'` -> `nextForTimetable(profile, 'practice')` returns `{listId,setId,label,mode,url,completeEvent,summary}`. On the page itself: `window.NovaSpelling.next()`.
- Completion: when a practice round or test finishes the page fires `window.dispatchEvent(new CustomEvent('nova:spelling-complete',{detail}))` and `postMessage({type:'nova:spelling-complete',detail})` to `window.opener` / `window.parent`. `detail` = `{learnerId, mode, listId, setId, setName, score, total, passed, advanced, nextSetId, at}` (`passed` is `null` for practice).