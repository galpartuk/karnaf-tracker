# הקרנף – מעקב האזנה

A page that tracks which episodes of the podcast "הקרנף – עם יואב רבינוביץ׳" (בית הפודיום) the user has listened to.

- Artifact slug: 13af27a5-fe20-4f60-84d9-f4391d30eb42 (https://claude.ai/artifact/3RyqYqWSvZocvDvvB8rEiD)
- Files: index.html (page) + episodes.json (episode list, served beside the page).
- RSS feed: https://feeds.megaphone.fm/POLTD2316968013
- Listening progress: artifact db, doc `data/users/<id>/listened` = {nums:[episode numbers], at}. Capabilities: db, user, ui.
- **Refresh episodes** (the user says "עדכן פרקים"): download the feed to the scratchpad, run
  `python -I tools/yt_map.py <ytmap.json>`, `python -I tools/apple_map.py <apmap.json>`, then `python -I tools/build_episodes.py <feed.xml> episodes.json <ytmap.json> <apmap.json>` (it keeps Apple/YouTube links already in episodes.json), then publish_files with episodes.json only (patch mode).
- The page can't play audio inline (CSP allows only data:/blob: media and no foreign iframes), so buttons open new tabs; YouTube falls back to a search only when no video is known.
- The page also has a "חפש פרקים חדשים" button: it asks Claude (sample capability, web search) for episodes newer than the last one in the list and saves them to the shared db collection `newEpisodes` (docs `e<n>`: n, title, date, url, about). They have no MP3, only a link to the episode page. A full refresh from the feed replaces them (the feed wins on the same number).
- Links to anything on megaphone.fm (mp3 or its HTML player) do NOT open from the artifact (tested 2026-12-17); YouTube, Apple Podcasts and Spotify do. "נגן" opens the Apple Podcasts episode page (`ap`, plays in the browser without sign-in), else the YouTube video. Apple's lookup API only returns the newest 200 episodes, so older ones play on YouTube.
- YouTube: episodes.json `yt` comes from `python -I tools/yt_map.py <ytmap.json>` (yt-dlp over the show's playlist + channel uploads), passed as the 3rd arg to build_episodes.py. Episode 310 has no video.
