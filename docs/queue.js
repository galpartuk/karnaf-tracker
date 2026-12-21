// Continuous play: which episode comes after the current one, in the order the user chose.
// asc = oldest to newest (higher numbers next), otherwise newest to oldest.
// Episodes already listened to, and episodes without audio, are skipped. null = nothing left.
(function (root) {
  function nextUp(eps, cur, asc, isDone) {
    let best = null;
    for (const e of eps) {
      if (!e || typeof e.mp3 !== 'string' || !e.mp3.startsWith('https://')) continue;
      if (asc ? e.n <= cur : e.n >= cur) continue;
      if (isDone(e.n)) continue;
      if (best === null || (asc ? e.n < best : e.n > best)) best = e.n;
    }
    return best;
  }
  // Android stops the page's media session the moment an episode ends, and a hidden page may then
  // not be allowed to start a new one. So continuous play switches ~1.5s before the end instead.
  const LEAD = 1.5;
  function nearEnd(t, d) {
    return Number.isFinite(d) && d > LEAD * 2 && t >= d - LEAD;
  }
  const api = { nextUp, nearEnd };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KarnafQueue = api;
})(typeof window !== 'undefined' ? window : globalThis);
