# v0.3 QA

- 9/9 Node tests passed; syntax checks passed for app.js, server.mjs and dev.mjs.
- Real TypeScript bridge tested separately with Node 22 type stripping and in-memory browser storage.
- Local HTTP /golden-steps returns 302 Location: /studio; /learning returns main branded shell.
- Original catalogue and content tests use fixtures, not the complete live content bank.
- Full original Next.js project compilation, actual child-mode interaction, printing, mobile and desktop screenshots remain local acceptance checks.
- Focus mode is navigation simplification, not authentication or a child-proof lock. Single pinned routine per learner/day. No Supabase or production deployment.
