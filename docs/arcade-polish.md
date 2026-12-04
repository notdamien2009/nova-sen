# NOVA SEN Arcade: 35-game polish

Both archives in `sen/` remain unchanged. `scripts/content.mjs` builds one list and
one standalone arcade menu from the 30 original games and five Sensory v3 games.
Versioned Letter Trace and Dot-to-Dot replacements live in `sen/arcade-overrides/`.
The importer applies the other focused fixes rather than editing generated folders.

- Letter Trace: forgiving strokes, visible ink, progress after lifting and a keyboard alternative.
- Dot-to-Dot: eight animal illustrations, 10- or 20-dot paths, continuous dragging or ordered taps.
- Slide-aware play: handwriting, clock hands, colouring, rain and sand, maze, moving/placing blocks,
  puzzles, star connections, bubbles, ripples, beat pads, ant and glow effects.
- Discrete choice games retain their deliberate tap/keyboard controls. Games do not require drag to choose answers.
- Every game has an in-game sound bar. Fresh play starts muted, with a soft confirmation when enabled.
  A game that already stored a local preference may retain it outside the production sandbox.
- No new data collection, timers or public posting; existing pause and calm controls remain.

Run `npm test` in the site project. In the existing local preview, open My Games and
check Letter Trace and Dot-to-Dot first. For a physical iPad, check portrait and
landscape, lifting and resuming a stroke, and Sound on/off. Chromium touch emulation
does not replace a physical Safari test.
