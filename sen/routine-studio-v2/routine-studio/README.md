# Before you start: install Node.js
Install Node.js LTS from https://nodejs.org (not Current unless LTS is unavailable). Neither npm run dev nor RUN_SITE.bat installs Node. Open a new Command Prompt or PowerShell window after installation and run `node -v` and `npm -v`. Both must print a version. If not, restart the PC and try again.
## How to run the site
Unzip, open the routine-studio folder and double-click RUN_SITE.bat, or run `npm install` once then `npm run dev`. Open http://localhost:3000 when ready.
## If it does not start
Check Node is installed and use a new terminal. If port 3000 is busy, close the other app or run `npm run dev -- --port 3001` and open http://localhost:3001. npm install needs internet.
## What this Phase 0 site does
Build a visual routine, run Child mode or First / Then, and print. No accounts; saved in this browser only. Calm Reset resumes the same step with a fresh timer.
## How to print
Print schedule → /print → Print this page → A4 portrait. If browser storage is unavailable, use the browser print command directly from the builder to print the current in-memory routine.
## How to run tests
Run `npm test`. Follow MANUAL_TESTS.md for browser checks.
## What is deliberately not included yet
Accounts, cloud sync, photo cards, custom new steps, paid billing, classroom mode, read-aloud, Calm mini-games, share-by-email.


## Family workspace upgrade
The previous single routine is migrated into My routines. New templates create separate saved routines. Profiles are local nickname groups, not accounts. Photos are resized on this device; browser storage has a quota. Share links omit photos and localhost links only work on this computer. The optional interest form does not email anyone. Read-aloud uses the browser's installed speech service; availability varies. Offline caching is experimental and enabled only with `npm run build` then `npm start` on localhost or HTTPS; open the app and print page online first. Use browser printing to save a PDF. The social story and All About Me tools are basic local text editors. No cloud services or payments included.
