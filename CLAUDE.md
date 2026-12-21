# הקרנף – מעקב האזנה

Tracks which episodes of the podcast "הקרנף – עם יואב רבינוביץ׳" (בית הפודיום) the user has listened to, with a built-in player.

## Main version: standalone site (GitHub Pages)
- Site: https://galpartuk.github.io/karnaf-tracker/ — repo galpartuk/karnaf-tracker, served from `docs/` on `main`.
- Push over HTTPS (SSH push fails here): `git -c credential.helper= -c credential.helper='!gh auth git-credential' push`.
- `docs/index.html` loads episodes live from the RSS feed (https://feeds.megaphone.fm/POLTD2316968013 — it sends CORS `*`), so new episodes appear by themselves. `docs/episodes.json` is only a fast first paint + YouTube links (`yt`).
- Player: plain `<audio>` on the feed's MP3, remembers position per episode, auto-marks listened near the end, Media Session for the lock screen.
- Sync: `docs/sync.js` — state `{v,l:{n:[0|1,ts]},p:{n:[sec,ts]}}` merged per episode by newest ts, stored in a private gist file `karnaf-tracker.json` (gist 8ca1ed3718537eb361f4700da79cec0f). Each device: the user pastes their own GitHub token (scope gist) once; it stays in that browser's localStorage. Never enter a token for the user.
- Continuous play: toggle «ניגון ברצף» (in the tools row and in the player). About 1.5s before the end (`KarnafQueue.nearEnd`, while still playing — Android drops the media session at `ended` and a hidden page may not be allowed to start again) it plays `KarnafQueue.nextUp`; `ended` is the fallback (`docs/queue.js`): next episode in the chosen sort order, skipping listened ones; stops at the end. Sort order and the toggle are kept in localStorage. Media Session `nexttrack` uses the same rule.
- Home screen (Android): `manifest.webmanifest` + PNG icons (`icon-192/512`, maskable) make the site installable; the header shows «הוספה למסך הבית» when Chrome fires `beforeinstallprompt`. Icons were rendered from the SVG with headless Chrome. A real Android home-screen widget is not possible for a web app.
- Tests: `node --test tests/sync.test.js tests/queue.test.js` (merge + gist client with a fake GitHub; continuous-play order).
- Android emulator `office-pixel7` exists, but its Chrome is 113 and crashed/black-screened (2026-12-21); DevTools socket never appeared. In Git Bash set `MSYS_NO_PATHCONV=1` for adb paths. Real-phone testing is the reliable route.
- A script `click()` on play is not a user gesture, so audio won't start in browser tests: press play with a real click.
- Refresh YouTube links: `python -I tools/yt_map.py <ytmap.json>` then `python -I tools/build_episodes.py <feed.xml> docs/episodes.json <ytmap.json>`, commit, push.

## Old version: Claude artifact (deleted 2026-12-17)
- Claude artifact pages cannot play audio/video inline (CSP blocks foreign media and iframes) and cannot link to megaphone.fm at all; that is why this project is a standalone site. Its files are in git history.
