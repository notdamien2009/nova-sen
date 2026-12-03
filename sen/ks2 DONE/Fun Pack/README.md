# NOVA Kids Fun Pack — shell kit (samples)

A lighter **3-stage** lesson shell for short, cheap 10–20 minute activities, built on the same NOVA Kids engine as maths and English (Jeff Smarticus, read-aloud, parent notes, local progress, stickers or badges).

## The three stages
1. **Get Ready** — Jeff's animated hook, a "what you need" kit list, and a safety or grown-up badge.
2. **Let's Do It** — big step-by-step cards with tick-off boxes, a timer, and one little interaction per step (`tap`, `drag`, `quiz`, `order`, or `play`).
3. **Show Off** — a "did you do it?" tick, a fun fact, a sticker or badge, and an optional photo prompt for parents.

Cover chips show the **age band**, **Needs a grown-up**, **Screen-free** (or on-screen project), the category, and the time.

## Skins
- Years 3–4: bright kid skin (`"skin": "younger"`).
- Years 5–6: older navy/neon skin (`"skin": "older"`), with XP and hex badges.

## Samples in this kit
- `out/NOVA-FUN-Y34-L001.html` — Make a sandwich with a grown-up (bright, needs a grown-up, screen-free).
- `out/NOVA-FUN-Y56-L001.html` — Code a simple catch game (older skin, on-screen project, with a playable catch game).

Each lesson is one standalone offline HTML file. No internet is needed once it is on the device.

## How a new lesson is built
1. Write a mini plan from `LESSON-PLAN-TEMPLATE.md` (see the Lesson Plans zip for the full list of about 200 outlines).
2. Save the content as JSON in `lessons/FUN-Yxx-Lnnn.json` (`subject: Fun`, stages `ready`, `do`, `show`).
3. From this folder, with the main factory still at `../factory` (read-only):

```
python3 tools/build.py lessons/FUN-Y34-L001.json
python3 tools/test_fun.py out/NOVA-FUN-Y34-L001.html
```

The build reuses the factory engine, fonts, Jeff art, and skins. It does not change any maths or English files.

## Widgets
`funhook` · `funkit` · `funsafe` · `funsteps` (timer + interactions) · `fundidit` · `funfact` · `funphoto`

## Folder map
- `src/funbox.js`, `src/fun.css` — the Fun Pack add-on
- `tools/build.py`, `tools/test_fun.py` — build and headless Chrome tests
- `lessons/` — JSON
- `out/` — standalone HTML
