# Installing Ready Steady Routines 1.0

**Best way: use a fresh folder**, and keep your old one as a backup.

1. Stop the old site if it's running: click its black window and press **Ctrl+C**, or close it.
2. Leave your old `routine-studio` folder exactly as it is. That is your backup.
3. Right-click `routine-studio-premium.zip` → **Extract All…** → set the destination to **`C:\Users\PC Deals\Desktop`** → Extract. The zip already contains a folder called `routine-studio-v2`, so you get **`C:\Users\PC Deals\Desktop\routine-studio-v2`** with `package.json` and `RUN_SITE.bat` directly inside it.
4. Double-click **RUN_SITE.bat** in the new folder. The first run installs packages, which needs internet and takes 1–2 minutes.
5. Your browser opens **http://localhost:3000**. Work through **LOCAL-TEST.md**.

Your saved routines live in the browser, not in the folder. If you open http://localhost:3000/studio in the same browser, the new version picks them up and gives them the new pictures.

Unzipping on top of the old folder is not recommended: old files such as `THEME_UPDATE.txt`, `MANUAL_TESTS.md` and the old components would be left behind. If you must do it, delete the old `components`, `app` and `lib` folders first, then unzip and accept "Replace".
