# NOVA Golden Steps v0.12 - Learner profiles and nicer dropdowns

## What changed
- **"Who's learning today?" picker** at `/who`. After a parent signs in (or creates an account) they land here, choose a learner, then go on to My Day (or the page they were heading to).
  - Netflix-style cards: avatar, colour, name and optional age or stage.
  - **Add learner**: name or nickname, avatar, colour, optional age or stage, optional "what helps" note (300 characters).
  - **Manage learners** shows an Edit button on every card. The edit form has **Remove learner**, with a confirm. Removing the last learner returns to the "set up your first learner" screen.
  - A brand-new parent has no learners, so the page asks them to create the first one. That learner replaces the old automatic "Learner" placeholder.
  - Plan limit is unchanged: 4 learners, or 1 on the single-learner plan.
  - Once per browser session (per parent). Opening any app page in a new session sends the parent to the picker first (`/who?next=...`).
- **Header learner menu** replaces the plain dropdown. It shows an avatar, name and chevron, then a styled panel listing every learner with a tick on the active one, plus **Add learner** and **Manage learners**.
  - Keyboard: Enter/Space/ArrowDown open it, arrows/Home/End move, Esc closes and returns focus, Tab closes.
  - Outside click closes it. The open animation is skipped for reduced motion and for the Calm/Focus display modes.
- **Every native dropdown restyled** (Parent Hub levels, plan settings, SEN Connect, Today Board, home page preferences): one chevron, rounded corners, theme colours, focus ring, 48px tap height. In Chrome/Edge 135+ the open list is styled too, with rounded corners, a tick and theme colours. Other browsers keep a themed native list.
- Parent account page has a **Choose learner** button and sign-out clears the "chosen" flag.

## Where the data lives
Learners were already stored per parent as `nova-sen:family:v2:parent:<id>` (`profiles[]` plus `active`) and are synced through the existing `family_workspace` table, which already has row-level security so a parent only sees their own row. Learners now also carry `avatar`, `colour`, `stage` and `notes`. Lessons, diary, routines and progress were already stored per learner (`profile.days`), so they follow the active learner. **No new Supabase table or migration was added**: a separate `learners` table would duplicate and conflict with the synced workspace.

## Test it
```powershell
npm test
$env:NOVA_LOCAL_PREVIEW='1'; npm run dev    # local demo: no Supabase login needed
```
Then open http://localhost:3000/my-day and you will be sent to the picker. Without `NOVA_LOCAL_PREVIEW`, sign in at http://localhost:3000/sign-in with a real parent account (the site uses the hosted Supabase project) and you land on the picker.

1. Pick a learner, or Add learner, then Save.
2. In the header, open the learner menu with the mouse and with the keyboard (ArrowDown, Enter, Esc).
3. Switch learner and check My Day, Calendar and Progress follow the active learner.
4. Parent Hub: open the Year dropdowns.

## Files
Changed: `public/app.js`, `public/sen.css`, `public/today-board.css`, `public/home.css` (dropdown block only), `public/account-page.js`, `public/account.html`, `server.mjs`, `scripts/build-vercel.mjs`, `vercel.json`. New: `tests/learner-profiles.test.mjs`, this file. Originals are in `_backup-learner-profile/`.

## Limits
- Studio routines (`/studio`) are still one shared workspace, not per learner.
- The Today Board uses whichever learner is active but has no picker of its own.
- Lessons under `sen/` are third-party content pages and were not restyled.