# NOVA Golden Steps — v0.3 drop-in upgrade

**Small steps. Big possibilities.**

Apply to the existing v0.2 `nova-sen` repository. Stop the running server (Ctrl+C), make a local backup or commit, then extract this ZIP into the repository root, accepting replacement of the matching files. Merge folders; do not delete the existing `sen` directory or the `.git` directory. This ZIP intentionally contains only changed files. Original lesson and game banks are not included or modified.

## Run locally

```powershell
npm install
npm test
npm run dev
```

Open http://localhost:3000. If Golden Steps dependencies are missing, run `npm run setup:golden` once before `npm run dev`. Existing Golden Steps installations can be reused. Keep all three local services (3000/3001/3002) available. Do not connect Supabase or deploy yet.

## New behaviour

- NOVA Golden Steps branding in the main shell, page titles and reports. Existing Golden Steps visual identity and selected theme remain intact.
- Golden Steps navigation now goes to `/golden-steps`, which redirects to the original full-page `/studio` route. No iframe or surrounding dashboard. The focus toggle hides return navigation and the builder's home/footer links; it is not a secure parental lock or kiosk mode. Unlock remains available. Original Build, Child mode, First/Then and print functionality is retained.
- My Day has morning, midday and afternoon sections, a progress indicator, planned lessons, a quiet break and optional games. A parent can choose a saved routine for the day, select its period, and see/check its actual steps. The active Studio routine is previewed before pinning. One pinned routine per learner/day is supported in this iteration; no invented schedule times. Extra routines and appointments can still be entered in Calendar.
- On `npm run dev`, a small guarded patch inserts an import and a single call in `StudioApp.tsx`, immediately before the existing Child mode Done handler advances to the next step. The patch is idempotent and refuses unknown source versions. No original routine content is replaced. If a pinned routine matches the active routine ID (or legacy active ID), title and every step, a completed step is recorded locally for the currently selected learner and date. Shared-link previews are excluded. Repeated Done events are deduplicated against the day's checklist. First/Then does not automatically record a whole routine. If a routine is edited or another routine is opened, repin it to today's plan to resume matching. Manual step recording remains available.
- My Learning shows subject choices first, then the next three unfinished lessons in curriculum order. Repeated topic names are kept because different lesson IDs may intentionally reinforce the same topic. Browse All is optional and paginated, including completed lessons. Fun Packs and Times Tables remain available.
- Parent Hub, learning/game viewer, curriculum importer, individual levels, diary, display settings and existing local data retained. Existing localStorage key intentionally unchanged to retain saved learner records. Studio routine definitions still belong to the shared local studio workspace, not separate authenticated accounts.

## Verification

9/9 Node tests passed in the build environment (including subject-first navigation, next-three filtering, routine preview/pinning, calendar display, guarded source patching, lesson progression, learner separation and catalogue/ZIP fixtures). Actual TypeScript bridge executed separately with Node 22 type stripping: wrong routine ignored, matching completion saved, duplicate suppressed, second learner unchanged. Main shell syntax and local HTTP redirect `/golden-steps` -> `/studio` verified. Full Next.js runtime/TypeScript compilation against the entire original repository and browser/mobile visual tests could not be performed here because the complete source/dependencies are on your local checkout. Do not treat this as production-ready.

## Local acceptance checklist

1. Open My Day: morning, midday and afternoon are readable without horizontal scroll. Confirm the existing lesson list loads.
2. Open Golden Steps: full-page original studio, no embedded scroll area. Toggle Lock routine view, unlock, and return to My Day. Test Build, Child mode, First/Then and Print.
3. Select the learner in My Day, save a routine in the studio, return, choose it and Add to today. Open the same routine in the studio, press Done in Child mode, then return to My Day: the matching step should show complete and the Calendar should contain its factual record. If the terminal warned that the guarded hook was not applied, manual step recording still works.
4. Open My Learning: choose Maths, English or Science, confirm no more than three unfinished lessons initially; Browse All exposes the rest. Finish one lesson and confirm the next unfinished one replaces it.
5. Check mobile width, keyboard navigation and display preferences. Use fictitious data only: there is no secure login or parent access control yet. The shell does not automatically alter lesson/game display settings.
6. Review GitHub Desktop changes (including the two-line StudioApp hook generated at startup), then commit yourself. No GitHub push, Vercel change or Supabase operation is performed by this patch.
