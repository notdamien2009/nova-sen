# NOVA SEN — local design build 0.1

## Windows quick start
1. Extract the ZIP into a new folder, not your existing NOVA Academy repo.
2. Open PowerShell in the extracted `nova-sen` directory. Install Node.js 20+ if needed.
3. Run `npm install` then `npm run dev`. Visit http://localhost:3000 . Ctrl+C stops it.

This prototype uses dependency-free HTML/CSS/JS and a loopback-only Node server, deliberately avoiding network dependencies during design iteration. The approved plan proposes Next.js, Supabase and Vercel for production; port the tested UI there after local approval. No Git push, billing, cloud connection or database modification is included.

## Import your existing folders
Run each command from the project folder; replace the example paths with your actual paths. Import only folders containing trusted public lesson/game assets, not personal records, secrets, or source code. The importer copies files, including relative assets, and indexes HTML. It does not modify the originals or automatically convert lessons into SEN versions.

```powershell
npm run import -- lesson "C:\NOVA SEN\KS2 lessons"
npm run import -- game "C:\NOVA SEN\30 SEN games"
npm run import -- routine "C:\NOVA SEN\Routine Studio"
npm run import -- curriculum "C:\NOVA SEN\KS2 curriculum"
```

Restart or refresh the browser. Imported HTML is shown in sandboxed previews without same-origin, storage or popup privileges; games relying on localStorage, fetch or server APIs may not work yet. The curriculum index is listed in the parent area. Only HTML is indexed. A project containing JS source instead of built HTML needs its own adapter/build. Source folders that overlap can produce duplicate entries. Reimports update the catalogue for that source path, but removed source files may remain copied on disk; manually remove obsolete batch folders before a clean reimport. All content is for adult review before child use. Large files must be slimmed and shared images deduplicated before deployment. Do not commit imported content until audited.

## What works in this build
- Learner homepage, library, sample micro-lesson (3 questions), hints, optional browser read-aloud, pause/resume, visual routine with editable steps, sample matching game, quiet space with optional motion and stop control.
- Local nickname, display options, activity record, print-to-PDF using browser, clear local data. No authentication; this is a single-device design test, not a safe multi-user service. Use fictional names only. Browser speech availability depends on the device; voice may be remote depending on browser settings.
- No forced audio, timers on lessons, competitive rankings or red-X feedback. Motion off by default; OS reduced-motion respected.

## Before public use
Review actual KS2 lessons and games for sensory load, age dignity, keyboard access, accurate marking, independent progress, and embedded data/network requests. Do not apply a cosmetic iframe tint and call it Calm Mode. Build a shared step adapter for canonical content; preserve original curriculum. Add genuine parent auth and separate learner profiles with RLS, protected parent management, deletion and privacy controls. Review DPIA/children's privacy, accessibility and consent before collecting any real child data. Keep Stripe disabled until tested. See docs/PRODUCTION-HANDOVER.md.
"# nova-sen" 
