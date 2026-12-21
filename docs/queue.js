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
  const api = { nextUp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KarnafQueue = api;
})(typeof window !== 'undefined' ? window : globalThis);
