# Doomsday Trainer

A small, dependency-free iPhone-friendly web app for Gregorian calendar practice (1600–2499; defaults to 1900–2099).

- Multi-select century picker with locally saved choices and a Gregorian century-anchor reference.
- All months, January/February, adaptive practice, and 60-second challenges.
- Local accuracy, correct-answer streak, daily practice streak, monthly results, and timed best. A daily streak counts local calendar days on which you answer at least one question.
- Built-in month anchors, leap-year rules, century anchors, and a worked example.
- Home-screen installation and offline practice after the first online visit.

## Run locally

Run `python3 -m http.server 8000`, then open `http://localhost:8000`. Localhost supports service workers; opening the HTML directly does not provide offline installation.

Run checks with `node --test tests/app.test.cjs`.

## Publish on GitHub Pages

1. On GitHub, create a **public** repository named `doomsday-trainer`. Leave it empty (do not add a README, license, or .gitignore).
2. In Terminal, run the following, replacing `YOUR_USERNAME` with your GitHub username:

   ```sh
   cd /Users/felipe/projects/doomsday-trainer
   git add index.html style.css app.js theme.js tabs.js sheets.js sw.js manifest.json icon.png icon-192.png README.md tests .nojekyll
   git commit -m "Publish Doomsday Trainer"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/doomsday-trainer.git
   git push -u origin main
   ```

   If GitHub asks you to authenticate, use your configured GitHub credential manager or a personal access token; your account password does not work for Git over HTTPS.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select **main** and **/ (root)**, then **Save**.
5. Wait for the Pages deployment to finish. Open the published URL shown there, normally `https://YOUR_USERNAME.github.io/doomsday-trainer/`.

No build step or dependencies are required. The `.nojekyll` file tells GitHub Pages to serve the static files directly. Keep the files at the repository root, not inside another folder.

## Install on your iPhone

1. Open the **published HTTPS address** in Safari on your iPhone. Do not use `localhost:8000` — that address refers to the device you are using.
2. Tap **Share**, then **Add to Home Screen** (you may need to scroll through the actions).
3. Turn on **Open as Web App**, if shown, and tap **Add**.
4. Launch **Doomsday** from the Home Screen while online. In Learn, look for **Ready for offline practice**.
5. You can now practice offline. Your Mac and its local server do not need to be running.

Official instructions: [GitHub Pages publishing](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [Apple Home Screen web apps](https://support.apple.com/en-az/guide/iphone/iphea86e5236/26/ios/26).

Progress uses localStorage under `doomsday-v1` and stays on the device/browser or installed app where you practice. Existing statistics are preserved. Clearing website data can erase progress, and Safari and the installed app should not be assumed to share storage. There is no account, backend, or device sync.

For app updates, change the cache version in `sw.js` whenever updating cached files. Reopen online to install the new offline shell; reopen again if an older page was already running.
