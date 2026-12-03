# Ready Steady Routines

Free picture routines for children. Build a routine in about a minute, run it on a phone with Now / Next / Then and a calm timer, or print it on A4. No account, no tracking. Everything is saved in the browser on the device.

## Before you start: install Node.js
Install the **LTS** version from https://nodejs.org. Then open a new Command Prompt and check that `node -v` and `npm -v` both print a version number.

## How to run it on your PC
1. Extract the zip to your Desktop. It creates `C:\Users\PC Deals\Desktop\routine-studio-v2`.
2. Double-click **RUN_SITE.bat**. The first time, it installs the packages (needs internet, about 1–2 minutes).
3. Your browser opens **http://localhost:3000**. Keep the black window open while you use the site.

Or in a terminal: `npm install`, then `npm run dev`.

**If it does not start:** check Node is installed and use a new terminal. If port 3000 is busy, close the other app or run `npm run dev -- --port 3001` and open http://localhost:3001.

## Pages
| Address | What it is |
|---|---|
| `/` | Landing page: who it is for, how it works, features, privacy, pricing, FAQ |
| `/studio` | The app: builder, Child mode, First / Then, library, family routines, tools |
| `/print` | A4 printing: List, Strip, Cut-out cards, First / Then |
| `/pricing` | Free vs Family plan (Family shows “Coming soon”) |
| `/privacy` | Plain-English privacy page |
| `/login` | “Accounts are coming soon” |

## Checks
```
npm test          # unit tests (Vitest)
npm run typecheck # TypeScript
npm run build     # production build
```
See **LOCAL-TEST.md** for the click-through checklist.

## Settings for later (optional)
Copy `.env.example` to `.env.local` to set your live web address, a privacy contact email, a waitlist endpoint or Stripe links. With none set, the site works fully and paid features say “Coming soon”.

## Project layout
- `app/` — pages, metadata, sitemap, robots, global styles
- `components/` — UI. `Icon.tsx` draws the picture set; `StudioApp.tsx` runs the studio
- `lib/icons.ts` — the original picture set (122 icons) and category colours
- `lib/data.ts` — the activity library, categories, popular cards and templates
- `lib/workspace.ts`, `lib/share.ts`, `lib/storage.ts` — template switching, share links, saving
- `public/` — logo, favicons, app icons, share image (`og.png`), manifest, offline worker
- `scripts/make-og.mjs` — rebuilds the share image source if you change the design

Ready Steady Routines is a visual planning tool. It is not therapy, a diagnosis or a behaviour programme.
