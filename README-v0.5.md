# NOVA Golden Steps v0.5 — daily visual routine integration

Apply this cumulative v0.4-based overlay on the existing v0.4 repository. Stop the server, extract into the project root and replace matching files. Do not delete `sen/` or replace its contents wholesale. Run `npm install`, `npm test`, `npm run dev`. If Studio dependencies are not installed, run `npm run setup:golden` first. Open http://localhost:3000/my-day.

## What to test
1. Open Golden Steps Routine Studio. Create and save named routines (e.g. Get ready for maths, Lunch, Bedtime).
2. Return to My Day and choose **Plan routines**. In Parent Hub select each saved routine, its moment, optional time, and repeat frequency (every day, weekdays, or today only).
3. My Day shows actual picture cards and step names, in routine order, above a separate academic timetable. Before-lesson routines appear as quick links on the matching lesson slot. The timetable is not a compulsory deadline.
4. Start a routine from My Day: the dedicated full-page scheduled player shows Now/Next/Then where available. Done records the exact occurrence/step; pause by returning to My Day, resume later. Undo is available. The original Studio still has its own builder/player/print features; standalone Studio completion deliberately does not write into an arbitrary scheduled occurrence.
5. Calendar shows scheduled occurrences for days already generated, and their step totals. Previous one-routine records migrate on access. Existing routine templates and lesson/game files are unchanged. Remove a routine from today or stop its repeating rule in Parent Hub; existing activity history remains. To change a rule, remove it and add the new schedule.

## QA
13 automated tests passed (daily plan, existing lesson routes, repeat rules, independent occurrences, migration, calendar, learner isolation, focused player, safe picture extraction, 35-game fixtures). The original GitHub Studio icon source has 122 extractable SVG literals and all passed the extractor allowlist. Browser navigation is blocked in the execution environment; actual browser visual QA and complete Studio integration must be checked locally. The 30-game archive and full lesson bank are not included in this overlay. New scheduled player does not replicate every original Studio feature (e.g. timer/First–Then mode); those remain available in the standalone Studio.

## Limitations
Local-only storage, no authentication or Supabase connection. Do not enter sensitive or identifying information on the development preview. Repeated custom photo snapshots consume browser storage; the existing local saving warning is retained. No secure kiosk lock is implied by the focused player. This overlay does not make the two-process local architecture Vercel-compatible and does not deploy anything.
