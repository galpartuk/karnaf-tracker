# הקרנף – מעקב האזנה

Tracks which episodes of the podcast "הקרנף – עם יואב רבינוביץ׳" (בית הפודיום) the user has listened to, with a built-in player.

## Main version: standalone site (GitHub Pages)
- Site: https://galpartuk.github.io/karnaf-tracker/ — repo galpartuk/karnaf-tracker, served from `docs/` on `main`.
- Push over HTTPS (SSH push fails here): `git -c credential.helper= -c credential.helper='!gh auth git-credential' push`.
- `docs/index.html` loads episodes live from the RSS feed (https://feeds.megaphone.fm/POLTD2316968013 — it sends CORS `*`), so new episodes appear by themselves. `docs/episodes.json` is only a fast first paint + YouTube links (`yt`).
- Player: plain `<audio>` on the feed's MP3, remembers position per episode, auto-marks listened near the end, Media Session for the lock screen.
- Sync: `docs/sync.js` — state `{v,l:{n:[0|1,ts]},p:{n:[sec,ts]}}` merged per episode by newest ts, stored in a private gist file `karnaf-tracker.json` (gist 8ca1ed3718537eb361f4700da79cec0f). Each device: the user pastes their own GitHub token (scope gist) once; it stays in that browser's localStorage. Never enter a token for the user.
- Tests: `node --test tests/sync.test.js` (merge + gist client with a fake GitHub).
- Refresh YouTube links: `python -I tools/yt_map.py <ytmap.json>` then `python -I tools/build_episodes.py <feed.xml> docs/episodes.json <ytmap.json>`, commit, push.

## Old version: Claude artifact (superseded)
- https://claude.ai/artifact/3RyqYqWSvZocvDvvB8rEiD (slug 13af27a5-fe20-4f60-84d9-f4391d30eb42), files `index.html` + `episodes.json` in the project root. Progress in artifact db `data/users/<id>/listened`.
- Claude artifact pages cannot play audio/video inline (CSP blocks foreign media and iframes) and cannot link to megaphone.fm at all; that is why the site exists.
