# NOVA Golden Steps — v0.7 Visual Experience + Parent Accounts

## Purpose and release status

Drop-in additive patch targeting the current `notdamien2009/nova-sen` main tree `c9b83f38704b809c4940f83a8a1494377b0e5295`. The repo's existing homepage, Today Board, 35 games, lessons, schedules, and Routine Studio are preserved. No direct Git push, no Vercel release, and no real user account has been created by this patch. The Supabase database setup was applied to the dedicated project already. Do not execute the included SQL again there.

### Apply the patch

1. Stop the local development server. Commit or back up current local work before changing source files.
2. Extract this archive into the **root** of the existing nova-sen repository (where package.json is). The new files are additive. The installer modifies exact source anchors rather than copying older full application files over current work.
3. In PowerShell at the repo root, run:

```powershell
node scripts/install-parent-auth.mjs --check
node scripts/install-parent-auth.mjs
npm test
npm --prefix sen/routine-studio-v2 ci
npm --prefix sen/routine-studio-v2 run typecheck
npm --prefix sen/routine-studio-v2 test
npm run build
```

The installer verifies source anchors and JavaScript syntax before writing changes. It requires network access to install the exact Supabase SDK version 2.120.0 and vendor its official UMD browser bundle. Do not proceed if the check or SDK installation fails. The full upstream repository and npm registry could not be accessed from the artifact-generation container, so the full integrated test/build is still outstanding. The existing Node 22 Vercel project does not need an additional server or a new Vercel project.

Review the diff, including `public/supabase-browser.js`, package.json and package-lock.json. Commit these generated files and the rest of this patch. Never commit service-role keys or SMTP passwords. Run the commands on a clean working copy once; do not rerun the installer on partially modified files. If a failure occurs, inspect the error, restore the original source from your backup and fix the cause before retrying.

### Supabase dashboard settings before your first registration

Dedicated project ref: `tkbhjbpiiierhjhjfjdd`. Database schema is installed with `parent_profiles` and `family_workspace`, both scoped to `auth.uid()`. Public frontend uses only the project's publishable key. No service-role key is required.

Open https://supabase.com/dashboard/project/tkbhjbpiiierhjhjfjdd/auth/url-configuration and set the Site URL to `https://nova-golden-steps.vercel.app`. Add exact Redirect URLs `https://nova-golden-steps.vercel.app/sign-in` and `http://localhost:3000/sign-in` (local testing only). Leave email confirmation enabled; confirm Email provider and signup are enabled. Check password policy and SMTP. Default Supabase mail may be restricted to approved team addresses; configure a dedicated sender for other families before release. Do not disable confirmation to work around email issues. PKCE links should be opened in the same browser/device where they were requested.

### First account and acceptance testing

After successful local build, commit and push as normal. Vercel automatically deploys main. Verify deployment Ready for the new commit and navigate to `https://nova-golden-steps.vercel.app/sign-in`. Choose Create parent account and use your own email, then confirm it. Sign in. Open Parent account, save the parent display name and click Enable automatic cloud sync if you want data shared between devices. Add a **test nickname**, create one routine, schedule it, mark a step complete, finish a test lesson, add a diary event and open Today Board. Return to Parent account, verify cloud status and sign out; sign back in and verify records. Test a second browser: sign in, enable cloud sync, confirm the cloud copy is downloaded. Verify signout redirects to sign-in and cannot display family data. Test password reset and a second disposable account only after the first succeeds; check cross-account access and local storage isolation.

### What is included

- 48 original SVG illustrations, 35 matching game IDs, main features, and subjects.
- Full-size decorative hero artwork, richer subject tiles, individual game artwork, picture-card routines, softer lavender/indigo/gold themes; Explore/Calm/Focus preference per learner. Calm and Focus reduce artwork saturation, movement and distractions; existing focused routine player remains separate. Not a one-task-only redesign of every lesson.
- Existing homepage animated demonstrations kept; illustrated feature-world section added.
- Parent email signup, confirmation flow, password login/reset, account name, signout and client-side authenticated workspace gating. Routine Studio and print routes and Today Board use verified parent-scoped local storage. Original lesson/game files remain static and sandboxed, not paywalled or authenticated at server level. Parent Hub is not a separate PIN/child-permission boundary within the parent's session.
- Optional automatic sync of workspace snapshots (learner profiles, learning progress recorded by the app, daily routine rules and records, display settings, routine studio and Today Board). Original lesson-internal storage and game-internal scores are not yet synced. The current preview is one account/family, not school staff roles or multi-parent sharing. Sync is enabled explicitly on each device, with revision matching and manual conflict resolution; not realtime cross-tab collaboration. Existing unscoped data is never silently uploaded; optionally import from Parent account into an empty account. Old local data is retained until you remove it deliberately. Local data stays on the device after sign-out; shared devices require additional safeguards. Do not enter sensitive child information or real pupil data until production privacy, retention and account deletion policies and browser tests are complete.

### Verification performed

- Supabase parent/account isolation and anonymous access rollback tests passed in earlier round. Revision compare-and-swap rollback test passed during this release. No actual test accounts were retained. Security advisors returned no lints before/after schema revision addition.
- 9 targeted mocked browser/session and cloud-sync tests pass (`node --test tests/parent-auth.test.mjs tests/cloud-sync.test.mjs`). These are not real email/auth integration tests.
- 48 SVG assets parsed as valid XML and a 16-cover preview rasterized. Actual application responsive/browser visual tests are outstanding.
- Reviewed current GitHub source anchors for the main workspace, Today Board, homepage, local server, static build, tests, and studio storage. The installer performs guarded source and syntax checks on the user's real repository before applying. Full npm installation, Next production build, live signup/confirmation/reset, and browser-to-Supabase Data API access still require verification.
