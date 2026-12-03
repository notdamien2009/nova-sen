# NOVA Golden Steps v0.4 — visual identity and homepage

Apply to your existing **v0.3** checkout. Stop the local server, back up or commit your current files, then extract this ZIP into the repository root. Accept replacements and merge directories. Do not delete the `sen/` directory, `.git/`, existing lesson/game ZIP archives, or Routine Studio source. Existing learner records use the same localStorage key and are retained.

```powershell
npm install
npm test
npm run dev
```
Open http://localhost:3000. `/` is the public-facing homepage; Sign in (`/sign-in`) redirects to `/my-day` without authentication. The brand link returns to the public homepage. If Golden Steps was not previously installed, run `npm run setup:golden` once. No Supabase, Vercel or GitHub changes.

## Changes
- New independent homepage, animated visual daily planner, scroll-triggered illustrative feature demonstrations, dedicated Routine Studio / learning / sensory play / Parent Hub sections, responsive navigation, homepage light/dark toggle and pause-motion control. Illustrations labelled as examples, not real customer records. No external fonts, autoplay sound or tracking.
- Family workspace recoloured to soft lavender, muted daylight and midnight indigo, with champagne gold and blue/rose accents. High contrast and existing per-learner accessibility controls preserved. Existing saved theme IDs (cream/white/dark/contrast) remain compatible. Studio and standalone lesson/game internals keep their own existing display controls; no untested cross-app theme changes.
- Five original uploaded games retained byte-for-byte inside `sen/NOVA-Sensory-Games-v3.zip`; catalogue extracts only the five named game files and their menu. Separate Sensory play category. Original 30-game archive stays in place. Games have their own sound/motion settings, with sound off and lively motion initially in the five supplied files. The homepage movement switch only controls the homepage.
- Existing full-page Golden Steps, routine progress bridge, daily timetable, subject-first learning and family diary behaviour retained from v0.3.

## Verification
10/10 Node tests passed, including the actual five-game ZIP alongside a synthetic original 30-game archive; confirmed 35 unique entries. HTTP responses: homepage, workspace, assets, all five real game HTML files 200; sign-in 302 to My Day; Golden Steps 302 to Studio. Browser local URLs blocked by environment policy; static homepage HTML/CSS rendered via browser set_content at desktop and mobile, theme/motion controls checked, decorative overflow corrected. Full original content bank and Next.js runtime not mounted here; actual game interaction, sound and all workspace screens need local testing. Do not interpret fixture tests as full production readiness. The repository remains local-first and this temporary sign-in is not security or access control.
