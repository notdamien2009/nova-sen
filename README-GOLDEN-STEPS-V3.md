# NOVA Golden Steps | Classroom drop-in v3

This cumulative ZIP replaces the v1 and v2 School Routines ZIPs. **If you have not installed those, use this ZIP alone.** Built against the complete nova-sen repository at commit f38ba25642aacbedbb60b136ebe83b8cefcd71c3. No changes have been pushed or deployed.

## Included

- Home and School routine libraries with 8 School presets and 27 new illustrated cards, including Any Lesson and PE.
- My Day and Parent Hub link to **Today Board**. Staff can set up a reusable daily plan, present Now / Next / Then, launch a saved Studio routine, change today's activity without marking it completed, and print the whole day. The board is separate from learner records and stays in this browser.
- Child mode and First / Then offer **I need help**, **More time** and **Not now** without moving forward or completing the current step. The routine player timer is off by default. Studio supports pictures plus words, pictures only, and words only. The My Day routine player also offers non-completing support.
- Set the active learner's preferences from **Display**. Routine Studio and Today Board follow supported preferences. The five NOVA Sensory Play games inherit adjusted text, spacing, contrast and reduced-motion settings and always start muted. Allow sound controls in Display if you want to be able to turn game sound on manually. Reduced motion is not a claim that all animation is removed (e.g. tap-to-ripple still gives visual feedback). Other original games and lessons retain their own controls. Browser/device voices determine read-aloud output.
- This update does not add secure accounts, remote sharing, synchronisation or pupil tracking to the classroom board. For a staff-led pilot, use class activity labels and test data only. Do not enter pupil names, photos, diagnoses or individual logs.

## Apply on a branch, not straight to production

1. Back up the repo or commit local work. Create a branch in GitHub Desktop, e.g. golden-steps-classroom-v3, from your nova-sen main.
2. For an unmodified checkout at the base commit, extract the ZIP into the root of the full repo, merging folders and replacing matching files. Do not delete the existing folders or the lesson and game archives. This ZIP only contains changed/new files plus these instructions and a patch.
3. Alternatively, use the patch (not both methods): run git apply --check path/to/golden-steps-classroom-v3.patch then git apply path/to/golden-steps-classroom-v3.patch. If you already installed v2 and made additional edits, compare the files and merge rather than overwriting your work.
4. Run the checks. Review the changes, then push your review branch and open a pull request when ready. Depending on settings, a branch push may trigger a Vercel preview. Merging to main may deploy to production; wait until you're ready.

## Local checks

    npm --prefix sen/routine-studio-v2 ci
    npm --prefix sen/routine-studio-v2 test
    npm --prefix sen/routine-studio-v2 run typecheck
    npm test
    npm run build
    npm run dev

Start with My Day → Today Board. Link a generic School routine to Maths. Present the board, launch Maths, ask for more time, return to the same step, and go back to the board. Use Change of plan and verify the original daily default hasn't been edited. Print the whole plan. Open Display and enable high contrast / reduced motion, then enter Routine Studio and the five sensory games to check the same choices follow. Test on Billing Brook's actual devices, with assistive technologies and staff, before using with pupils. These implementation checks are not accessibility certification.
