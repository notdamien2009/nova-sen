# Ready Steady Routines 1.0 — what changed

## Fixes
- **Template tiles no longer pile up copies.** Tapping Morning / After school / Bedtime / Leaving now switches the routine you are editing. If you have changed it, it asks first (Switch, Keep this one and add as new, or Keep editing), and Undo works straight after.
- **Share links keep the routine type** (Bedtime stays Bedtime, custom stays custom) and carry the pictures. Old links still open. Links now go to `/studio#r=…`; old `/#r=…` links redirect.
- **“Morning is finished. That is enough.”** uses the short name, as in the spec.
- **Browser bar colour follows the theme** (light, dark, high contrast, low sensory).
- **Waitlist is honest.** With no waitlist address set it just says “Family plan — coming soon” and collects nothing. One setting (`NEXT_PUBLIC_WAITLIST_URL`) turns it into a real form later.
- Code reformatted so every file is readable and editable.

## Phone layout
- The studio now opens with today’s routine, **Start routine**, First / Then and the template tiles at the top.
- “My routines & family” and “More tools” are folded away underneath.
- First / Then now hides the header and tabs, the same as Child mode.

## New picture set
- 122 original icons (110 library cards plus 12 for your own cards). They share one rounded style with a single stroke weight, and each category has its own soft colour. **Every card is different**, so Maths, Art and Music no longer share a picture.
- The library opens with **12 popular cards**. The rest sit in 11 folding categories, and search covers all of them.
- Make your own card with a name and one of 12 symbols. Any step can still use your own photo.

## Printing
- Four A4 layouts: **List** (with tick boxes), **Strip**, **Cut-out cards** and **First / Then**. The pictures are big and resize to fill the page.
- There's an on-screen A4 preview that scales down to fit a phone.

## Premium finish
- A new logo (mark plus wordmark), favicon, app icons and an Apple touch icon.
- A new landing page:
  - hero with a phone and printed-chart mockup
  - who it's for and how it works in 3 steps
  - features
  - private by design
  - pricing
  - FAQ
- New pages: `/pricing`, `/privacy`, `/login` (coming soon) and a friendly 404.
- Nunito typeface, plus refined spacing, shadows and a polished default palette. All four display themes are kept.
- Gentle motion: cards rise in, new steps "pop" and the calm stars twinkle. Motion turns off for "reduce motion" and in Low sensory mode. There are still no sounds, no countdown numbers and no confetti.
- Child mode adds progress dots, a bigger Now card, a breathing circle on Calm Reset, and an optional larger-words or pictures-only view.
- Toasts with Undo, a confirm dialog and empty states.

## Launch basics
- Page titles and descriptions, Open Graph and Twitter share image (`public/og.png`, 1200×630).
- `sitemap.xml`, `robots.txt`, web app manifest with PNG icons, offline worker (production build only).

## Tests
- 20 tests, up from 10. They cover template switching never duplicating, share-link type round-trips, old-link support, migrating old saved data, the finished wording, and that every card has its own picture.
