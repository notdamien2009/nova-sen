# Manual tests

- [ ] Node is not started by this project; README tells me to install LTS from https://nodejs.org first.
- [ ] `RUN_SITE.bat` is present. (On Windows) If `node_modules` is missing it runs `npm install`, then `npm run dev`. If Node is missing it says so and does not hang silently.
- [ ] `npm test` passes.
- [ ] Home page loads at http://localhost:3000 with the cream/teal Routine Studio look, UK wording, and the disclaimer.
- [ ] Default routine is Morning with the seven default steps.
- [ ] Switching to Bedtime replaces the steps with the six bedtime steps, including the label “Pyjamas”.
- [ ] I can add a palette card, remove a step, and move a step up and down. Duplicates cannot be added.
- [ ] I can set Breakfast minutes to 1 for a quick timer test.
- [ ] Child mode shows Now / Next / Then, a filling bar with no numeric countdown, and a large Done button. No parent palette is visible.
- [ ] When the bar finishes, the step does not auto-complete. The label asks me to press Done when ready.
- [ ] Done walks through every step and then shows “All done” / “Morning is finished. That is enough.” with Start again. Start again returns to the first step.
- [ ] Calm Reset pauses and returns to the same step.
- [ ] The discreet Parent control returns me to the builder.
- [ ] First / Then with Morning shows Wake up then Toilet, advances with Done with First / Done with Then, then “Both done”.
- [ ] Removing all but one step and opening First / Then shows the two-step message, not a crash.
- [ ] Print schedule opens `/print`. Browser print preview is A4, black on white, large type, no buttons, no timer, footer “Made with Routine Studio”.
- [ ] Refreshing the home page restores the last routine (and minutes edits) from localStorage.
- [ ] The site is usable at 360px width with no horizontal scrollbar.
- [ ] No sounds, no red countdown, no confetti, no login wall.

## Studio refresh
- [ ] Desktop shows a two-column workspace; mobile at 360px shows a single column without horizontal scrolling.
- [ ] Search filters activities; clearing restores all cards.
- [ ] Undo restores an edited or replaced routine.
- [ ] All three display preferences apply to child and First / Then modes and survive refresh.
- [ ] Shoes and coat shows its four-minute default in the selector.
- [ ] Print preview remains white, with no workspace controls.
- [ ] With storage blocked, printing from the builder uses the current in-memory routine.

## Family workspace upgrade (not yet browser verified)
- [ ] Existing routine and theme migrate without loss.
- [ ] Create two profiles, create/duplicate routines, switch back and verify each edit persists.
- [ ] Rename a step, add/remove a photo, create and reuse a custom card.
- [ ] Share a routine, open it in another tab and verify saved routines remain unchanged until explicitly copied.
- [ ] Check all print formats, child display settings and optional speech.
- [ ] Test local interest consent and deletion.
- [ ] Production build: open online, reload, then disconnect and test offline reload and printing.
