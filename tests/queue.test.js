const test = require('node:test');
const assert = require('node:assert');
const Q = require('../docs/queue.js');

const ep = (n, mp3 = 'https://x/' + n + '.mp3') => ({ n, mp3 });
const eps = [ep(1), ep(2), ep(3), ep(4), ep(5)];
const none = () => false;

test('oldest-to-newest plays the next higher episode', () => {
  assert.strictEqual(Q.nextUp(eps, 2, true, none), 3);
});

test('newest-to-oldest plays the next lower episode', () => {
  assert.strictEqual(Q.nextUp(eps, 4, false, none), 3);
});

test('skips episodes already listened to', () => {
  const done = n => n === 3 || n === 4;
  assert.strictEqual(Q.nextUp(eps, 2, true, done), 5);
  assert.strictEqual(Q.nextUp(eps, 5, false, done), 2);
});

test('skips gaps and episodes without audio', () => {
  const list = [ep(1), ep(3, null), ep(7), ep(9)];
  assert.strictEqual(Q.nextUp(list, 1, true, none), 7);
  assert.strictEqual(Q.nextUp(list, 9, false, none), 7);
});

test('stops at the end of the list', () => {
  assert.strictEqual(Q.nextUp(eps, 5, true, none), null);
  assert.strictEqual(Q.nextUp(eps, 1, false, none), null);
  assert.strictEqual(Q.nextUp(eps, 3, true, () => true), null);
});

test('works whatever order the list arrives in', () => {
  const shuffled = [ep(4), ep(1), ep(5), ep(2), ep(3)];
  assert.strictEqual(Q.nextUp(shuffled, 2, true, none), 3);
  assert.strictEqual(Q.nextUp(shuffled, 2, false, none), 1);
});

test('switches to the next episode just before the end, while still playing', () => {
  assert.strictEqual(Q.nearEnd(1799, 1800), true);
  assert.strictEqual(Q.nearEnd(1800, 1800), true);
  assert.strictEqual(Q.nearEnd(1790, 1800), false);
  assert.strictEqual(Q.nearEnd(0, NaN), false);
  assert.strictEqual(Q.nearEnd(0, 0), false);
});
