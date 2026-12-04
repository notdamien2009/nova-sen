# NOVA Golden Steps v0.10 — Golden Garden

## Install

Extract this ZIP at the root of the existing `nova-sen` repository, overwriting matching files. It includes the complete homepage files from v0.9 plus the new site-wide visual layer. It works on the reviewed v0.8/v0.9 architecture (main reviewed SHA `a02f28e3337fbddb49c9e5c65e9bd92d8b334a09`). No installer or dependency update is required. If your local checkout has newer custom edits in these same presentation files, compare them before overwriting. The current GitHub source versions of visual-experience.css, visual-studio.css, account.css and today-board.css were matched to the base versions used by this patch.

```
npm test
npm run dev
```

Review the homepage, My Day, Golden Steps Routine Studio, all learning and arcade screens, Quiet Space, Calendar, Parent Hub, Progress, Display settings, Today Board, account signup and billing panel. Test the modes Explore, Calm and Focus and the dark and high-contrast preferences. Then run `npm run build` and push only after your local test succeeds. Do not enable payments merely to test visual changes. Keep prior files available in Git so you can roll back.

## Scope and preservation

* New high-resolution RGBA mascot asset, embedded as WebP inside the existing SVG asset format so both the local server and Vercel build continue to serve `/art/*.svg` with no route changes. It replaces the previous screenshot-based mask. The landscape asset remains the approved cottage/lake image, not text or interface pixels.
* Full homepage, 3D-style illustrated category navigation, landscape headers with contextual teddy art, My Day routine and learning sections, subject and game gallery cards, routine player chrome, parent planning and calendar, settings, progress, full-screen arcade chrome, Studio builder and Today Board. Account/signup CSS is also updated. The five subject and five flagship sensory game images receive gradient/depth enhancements. Existing 30 other game cover drawings are retained and framed in the new gallery style.
* Explore gets the scenic artwork and richer colours. Calm and Focus suppress scenery/decorative movement, preserve meaningful images and keep the navigation in the same position. High contrast retains its original functional controls. No auto-playing sound or new compulsory animation. Studio's low-sensory theme retains its simplified presentation.
* Presentation only: no `app.js`, `server.mjs`, `vercel.json`, account or cloud sync script, API, billing, database or lesson/game HTML changes. The original pricing (£17.99 and £22.99 per month; £172.70 and £220.70 annually) and 21-day signup links remain intact. Existing lesson bank, activities and user records are not overwritten.

## QA and limits

`QA.txt` records browser checks using self-contained HTML with the earlier app logic and v0.7 visual/auth transformations, a simulated account and catalogue. The current repository component names and CSS bases were inspected. The full current repository and its dependencies were not available in the sandbox, so the latest integrated Next.js Studio, Today Board, arcade gameplay, Supabase, Stripe, and complete production build have not been tested. Actual browser screenshots for the fixtures show the implementation, not an image-generated mockup. The individual lesson and game interiors have not been redesigned in this patch. Do not represent this as a completed accessibility audit or a live production release.
