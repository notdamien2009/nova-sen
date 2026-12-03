# NOVA SEN v0.2 — QA checkpoint

## Verified in this development run

- GitHub main tree read successfully; not truncated.
- Actual `sen/ks2 DONE` paths matched by the canonical classifier: 1,284 candidates, 1,283 unique IDs, one duplicate ID. English Y3/Y4/Y5/Y6: 140/139/131/165 (575); Maths: 144/144/147/141 (576); Science: 34/36/36/26 (132). Counts are filename inventory, not a claim of complete curricula or pedagogical quality.
- Original 30-game ZIP directory entries inspected in GitHub. Game titles/category labels are preliminary, not a claim of assessed therapeutic value.
- Existing Golden Steps source/structure inspected and retained. A local proxy is provided for the existing Next.js studio; no rewrite of its files.
- Six automated unit/logic tests passed: canonical filename detection and duplicate resolution, bounded ZIP/traversal handling, fixture catalogue and 30-game extraction, all ten shell page renders and stable three-lesson plan, next-day progression and learner isolation, plan refresh preserving started lessons.
- JavaScript syntax checks passed.
- Local HTTP smoke test passed against a representative fixture: 12 shell/static routes, catalogue, original lesson and game delivery, rejected traversal, disabled old catalogue and proxy to a stub Golden Steps service.

## Not verified / blockers

- GitHub refused development-branch creation (403). No commit, push or merge was made. The upgrade is delivered as an overlay ZIP.
- The full remote content bank was not cloned into the execution environment. The real 1,283-file runtime catalogue, complete original game archive extraction, Fun Packs, asset resolution, actual Next.js build and Golden Steps end-to-end behaviour must be checked on the local checkout. The archive central directory was inspected, but not all game code or behaviour was assessed.
- Chromium navigation to the local preview was blocked by the environment (`ERR_BLOCKED_BY_ADMINISTRATOR`); no browser-based visual, interaction, screen-reader or responsive QA was completed. Node VM renders and HTTP checks are not a substitute.
- Routine completion, lesson hand-in and game completion are explicit manual activity records. No automatic bridge to underlying source HTML or per-learner Golden Steps workspace sync yet. Display settings apply to the shell only.
- No actual parent authentication, cloud persistence, private records, production hosting, billing, legal/medical guidance validation or accessibility certification. The local demo is for fictitious data only.

## Next gate

1. Apply overlay locally, install Golden Steps dependencies, start, inspect actual catalogue warnings and browser behaviour.
2. Fix integration defects and validate a sample in each subject/year, all 30 games, Golden Steps core paths and diary/calendar flow.
3. Align sensory settings and progress reporting across the original content engines; implement per-learner routine integration.
4. Consolidate for production deployment, implement authenticated family/parent roles, Supabase ownership policies and privacy controls only after approval; do not collect sensitive information or deploy publicly before that gate.
