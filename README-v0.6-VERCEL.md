# NOVA Golden Steps v0.6 — Vercel compatibility

Apply this patch to the complete repository `notdamien2009/nova-sen`, on top of v0.5 (`159c090`). This is not a standalone site archive. It contains no replacement lesson bank, game archive, or original Studio source tree. The production content already in your repository must remain in place.

## Local preflight (before pushing)

1. Stop the local development server and extract this archive into the repository root; accept file replacements. Include `.gitignore`.
2. In PowerShell at the repository root, run:

```powershell
npm --prefix sen/routine-studio-v2 ci
npm test
npm run build
```

3. Require all tests and the real Next.js export to pass. Check the `Hosted catalogue` summary. Expect 35 games, the full lesson bank (previously 1,283 unique lessons; build guard rejects fewer than 1,200), nonzero Fun Pack activities and at least 100 Studio picture icons. Investigate any warnings before pushing. The generated `dist/` and Next export are ignored by Git. Do not commit them.
4. Commit only source changes, then push to `main` yourself once. Vercel should pick up the repository and perform the configured static build. The existing local `npm run dev` command remains unchanged.

## Vercel project

- Team: `Nova` (`nova-72ae`)
- Project: `nova-golden-steps`
- Git repository: `notdamien2009/nova-sen`, branch `main`
- Expected domain: `https://nova-golden-steps.vercel.app` (verified assignment, not a live working deployment yet)
- Node.js: 22
- Framework preset: Other / none, root directory: repository root
- Install command: `npm --prefix sen/routine-studio-v2 ci`
- Build command: `npm run build`
- Output directory: `dist`
- The last three build settings are declared in `vercel.json`. Do not import the two automatically detected Next applications as separate Vercel projects.
- No Supabase, Stripe, waitlist or authentication connection is needed. The build explicitly disables the Studio's payment and waitlist public environment switches. Sign in remains a temporary redirect to My Day. Keep existing deployment protection until a working preview is verified, then share access appropriately with your brother. This is a family test, not a public launch.

## What the build does

- Builds the original Next.js Studio into static HTML and its required `_next` assets. Keeps Studio, print and legacy informational routes intact. Temporarily substitutes a static-export-friendly Home route and restores the source afterward.
- Copies the approved NOVA homepage and workspace shell into the export and writes a build-time JSON catalogue with the existing routine picture library.
- Exports selected lessons, supporting relative assets, Fun Packs and extracted game files. Avoids publishing the source ZIPs, unselected lesson HTML, dependency folders and source directories.
- Replaces localhost content links with relative HTTPS URLs in hosted mode; local mode retains the existing isolated content port.
- Disables the old root-scoped Studio offline cache for the combined hosted site to prevent it from serving stale homepage/Studio content. Prevents indexing of the family preview using robots.txt and response headers.
- Uses restrictive iframe/CSP sandboxing for hosted lessons and games. This prevents embedded content from accessing family workspace localStorage; a lesson or game that assumes same-origin storage or uses cross-origin fetch may need a subsequent dedicated content origin. Workspace/Studio share the intended application origin and keep their existing localStorage state there.

## QA evidence and limitations

15/15 Node tests passed against v0.5 plus this patch, including a fixture static export assembly with the actual five sensory games, catalogue URL/file checks, asset preservation, workspace routing and isolation configuration. The full remote source tree and installed Next dependencies were not available to run the full production build in the patch environment. A successful local build and a Vercel Ready status are required before claiming deployment success. No build or deployment was triggered by creating this patch. The full content corpus, browser interactions and actual response headers are still unverified.

## After deployment

Confirm the exact commit and Ready status in Vercel. Test `/`, `/my-day`, `/learning`, `/games`, `/studio`, `/print`, and `/api/catalog`; verify the five sensory games, representative lessons from each subject/year, a Fun Pack, routine save/reload, daily schedule and mobile layouts. Verify HTTPS content loads and parent records remain separate from lesson documents. If Vercel's static file size limits or a Next build error occur, stop retrying and inspect the first build log. If storage-dependent content fails, move the content bank to a separate static origin rather than weakening same-origin isolation. The hosted workspace is browser-local: data on your PC does not transfer automatically to your brother's device. Use test learner details only.
