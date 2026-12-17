const test = require('node:test');
const assert = require('node:assert');
const S = require('../docs/sync.js');

test('merge keeps the newest change per episode', () => {
  const phone = { v: 1, l: { 5: [1, 100], 6: [0, 300] }, p: { 7: [60, 100] } };
  const pc = { v: 1, l: { 5: [0, 200], 6: [1, 250] }, p: { 7: [30, 50], 8: [10, 1] } };
  const m = S.merge(phone, pc);
  assert.deepStrictEqual(m.l, { 5: [0, 200], 6: [0, 300] });
  assert.deepStrictEqual(m.p, { 7: [60, 100], 8: [10, 1] });
});

test('merge ignores junk from storage', () => {
  const m = S.merge({ l: { abc: [1, 1], 3: 'x', 4: [1, 2] }, p: null }, undefined);
  assert.deepStrictEqual(m, { v: 1, l: { 4: [1, 2] }, p: {} });
});

test('same() compares content', () => {
  assert.ok(S.same({ l: { 1: [1, 1] } }, { v: 1, l: { 1: [1, 1] }, p: {} }));
  assert.ok(!S.same({ l: { 1: [1, 1] } }, { l: { 1: [0, 2] } }));
});

function fakeGitHub() {
  const gists = {};
  let next = 1;
  const res = (status, body) => ({ status, ok: status < 300, json: async () => body, text: async () => JSON.stringify(body) });
  const fetch = async (url, opt = {}) => {
    if (opt.headers.Authorization !== 'Bearer good') return res(401, {});
    const u = new URL(url);
    if (u.pathname === '/gists' && (opt.method || 'GET') === 'GET') return res(200, Object.values(gists));
    if (u.pathname === '/gists' && opt.method === 'POST') {
      const b = JSON.parse(opt.body), id = String(next++);
      gists[id] = { id, files: Object.fromEntries(Object.entries(b.files).map(([k, v]) => [k, { content: v.content }])) };
      return res(201, gists[id]);
    }
    const id = u.pathname.split('/')[2];
    if (opt.method === 'PATCH') {
      const b = JSON.parse(opt.body);
      for (const [k, v] of Object.entries(b.files)) gists[id].files[k] = { content: v.content };
      return res(200, gists[id]);
    }
    return res(200, gists[id]);
  };
  return { fetch, gists };
}

test('gist: creates on first write, then reads back from another device', async () => {
  const gh = fakeGitHub();
  const pc = S.gist('good', gh.fetch);
  assert.strictEqual(await pc.read(), null);
  await pc.write({ l: { 1: [1, 10] }, p: {} });
  assert.strictEqual(Object.keys(gh.gists).length, 1);
  const phone = S.gist('good', gh.fetch);
  assert.deepStrictEqual((await phone.read()).l, { 1: [1, 10] });
  await phone.write({ l: { 1: [1, 10], 2: [1, 20] }, p: {} });
  assert.strictEqual(Object.keys(gh.gists).length, 1, 'updates the same gist');
  assert.deepStrictEqual((await pc.read()).l, { 1: [1, 10], 2: [1, 20] });
});

test('gist: a wrong token is reported as auth', async () => {
  const gh = fakeGitHub();
  await assert.rejects(S.gist('bad', gh.fetch).read(), e => e.code === 'auth');
});
