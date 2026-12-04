# NOVA Golden Steps v0.11 — Autism Awareness & Acceptance

## Install
Extract the complete ZIP at the root of your existing `nova-sen` checkout, overwriting matching files. This is cumulative with v0.10 Golden Garden, which had not been pushed to GitHub at the time of review (main SHA `a02f28e3337fbddb49c9e5c65e9bd92d8b334a09`). Compare against any local custom edits before overwriting. No dependencies or migration are needed for the visual changes.

```
npm test
npm run dev
npm run build
```
Review the homepage, My Day, subject and arcade galleries, Quiet Space, Parent Hub, Routine Studio and account screens. Push only after successful local testing. No GitHub push has been made.

## Changes
- New generated transparent teddy asset with the four-colour puzzle-piece jumper. The same bear is used in all eight rebuilt contextual header images (My Day, learning, sensory, quiet, parent, routine, calendar, Today Board), and the shared mascot references in the homepage, signup and Studio stylesheet. No screenshot cutout is used for this new bear.
- Original vector puzzle motif, with a linked homepage awareness and acceptance badge, new commitment section, example My Day panel and footer anchor.
- The requested puzzle motif is retained, but it is not universally accepted by autistic people; many favour a neurodiversity infinity symbol. Review with autistic users before making it the permanent brand identity. The site also explicitly welcomes all SEND learners.
- No changes to authentication, Stripe, cloud sync, learners, saved routines, lesson content, games or prices. This includes the existing 21-day no-card trial design and £17.99/£22.99 monthly plan copy (annual £172.70/£220.70).

## Donation proposal — NOT ACTIVE
Recommend a starting commitment of 1% of Golden Steps paid subscription receipts after refunds, excluding any applicable VAT, once an appropriate charity and written agreement are in place. For a non-refunded monthly payment without VAT: about £0.18 from £17.99 and £0.23 from £22.99. This is paid by NOVA from revenue, not added to the family's bill. Confirm the percentage, charity, accounting method, payment frequency, and any caps/minimums in writing first. Track refunds and payments; keep a separate donation ledger and transfer monthly or quarterly according to the agreement. Do not alter Stripe prices or enable automatic deductions as part of this update. No charity endorsement, actual partnership, or live donations are claimed. The public support text accurately states the scheme is not currently in place. Replace this wording with the agreed solicitation statement only after the partnership is established.

UK commercial fundraising guidance:
https://www.fundraisingregulator.org.uk/about-fundraising/resources/guidance-charitable-institutions-working-commercial-participators
https://www.fundraisingregulator.org.uk/about-fundraising/resources/do-you-need-solicitation-statement

## QA
See QA-v0.11.txt for 20 successful standalone homepage browser checks across 320, 390, 768, 1024 and 1440px. SVG XML validated; all nine new mascot-containing images decoded. Explore, Calm, Focus and dark mode tested for width, content visibility, image loading, and preserved signup links; badge anchor tested. QA uses embedded real assets and a simulated browser storage layer because the sandbox blocks local file navigation. Earlier v0.10 QA is retained separately and is not new integrated testing. Full current repository build, live Supabase, Stripe, accessibility user testing and gameplay remain outstanding. Preview HTML is standalone for design review; its workspace links need the running website.
