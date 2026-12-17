// Listening state and its sync through a private GitHub Gist.
// State: {v:1, l:{"<episode>":[1|0, ts]}, p:{"<episode>":[seconds, ts]}}
// Every entry carries the time it was changed, so two devices merge per episode: newest wins.
(function (root) {
  const FILE = 'karnaf-tracker.json';
  const API = 'https://api.github.com';

  const empty = () => ({ v: 1, l: {}, p: {} });

  function clean(s) {
    const o = empty();
    if (!s || typeof s !== 'object') return o;
    for (const k of ['l', 'p']) {
      const src = s[k];
      if (!src || typeof src !== 'object') continue;
      for (const [n, e] of Object.entries(src)) {
        if (/^\d+$/.test(n) && Array.isArray(e) && typeof e[0] === 'number' && typeof e[1] === 'number') o[k][n] = [e[0], e[1]];
      }
    }
    return o;
  }

  function merge(a, b) {
    a = clean(a); b = clean(b);
    const o = empty();
    for (const k of ['l', 'p']) {
      for (const n of new Set([...Object.keys(a[k]), ...Object.keys(b[k])])) {
        const x = a[k][n], y = b[k][n];
        o[k][n] = !x ? y : !y ? x : (y[1] > x[1] ? y : x);
      }
    }
    return o;
  }

  const same = (a, b) => JSON.stringify(clean(a)) === JSON.stringify(clean(b));

  function gist(token, fetchFn) {
    const f = fetchFn || root.fetch.bind(root);
    const h = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' };
    async function call(path, opt = {}) {
      const r = await f(API + path, { ...opt, cache: 'no-store', headers: { ...h, ...(opt.body ? { 'Content-Type': 'application/json' } : {}) } });
      if (r.status === 401) throw Object.assign(new Error('bad token'), { code: 'auth' });
      if (!r.ok) throw Object.assign(new Error('github ' + r.status), { code: 'net' });
      return r.json();
    }
    let id = null;
    return {
      async find() {
        for (let page = 1; page <= 5; page++) {
          const list = await call('/gists?per_page=100&page=' + page);
          const g = list.find(x => x.files && x.files[FILE]);
          if (g) return (id = g.id);
          if (list.length < 100) break;
        }
        return null;
      },
      async read() {
        if (!id && !(await this.find())) return null;
        const g = await call('/gists/' + id);
        const file = g.files[FILE];
        if (!file) return null;
        let text = file.content;
        if (file.truncated) text = await (await f(file.raw_url, { cache: 'no-store' })).text();
        try { return clean(JSON.parse(text)); } catch { return null; }
      },
      async write(state) {
        const body = JSON.stringify({ description: 'הקרנף – מעקב האזנה', files: { [FILE]: { content: JSON.stringify(clean(state)) } } });
        if (!id) await this.find();
        if (id) await call('/gists/' + id, { method: 'PATCH', body });
        else id = (await call('/gists', { method: 'POST', body: JSON.stringify({ ...JSON.parse(body), public: false }) })).id;
      }
    };
  }

  const api = { FILE, empty, clean, merge, same, gist };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KarnafSync = api;
})(typeof window !== 'undefined' ? window : globalThis);
