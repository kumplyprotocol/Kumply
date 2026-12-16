import assert from 'node:assert/strict';
import { test } from 'node:test';
import { adultAtLevel, birthDateCutoff, NonceStore, sameKey } from '../src/policy.mjs';

test('someone turns 18 on the birthday, not the day before', () => {
  const now = new Date('2026-12-16T12:00:00Z');
  assert.equal(birthDateCutoff(18, now), 20081216);
  assert.equal(20081216 <= birthDateCutoff(18, now), true);
  assert.equal(20081217 <= birthDateCutoff(18, now), false);
});

test('born on 29 February: adult on 1 March of a common year', () => {
  assert.equal(20080229 <= birthDateCutoff(18, new Date('2026-02-28T12:00:00Z')), false);
  assert.equal(20080229 <= birthDateCutoff(18, new Date('2026-03-01T12:00:00Z')), true);
});

test('the policy reads person_level, never a raw tier', () => {
  const { all } = adultAtLevel(2);
  assert.deepEqual(all.map((p) => p.claim), ['birth_date', 'person_level']);
  for (const level of [0, 4, 5]) assert.throws(() => adultAtLevel(level));
});

test('a nonce works once, and only while it is recent', () => {
  const store = new NonceStore(1000);
  store.issue('a', 0);
  assert.equal(store.consume('a', 500), true);
  assert.equal(store.consume('a', 500), false);
  store.issue('b', 0);
  assert.equal(store.consume('b', 1001), false);
  assert.equal(store.consume('never issued', 0), false);
});

test('a missing key never matches', () => {
  assert.equal(sameKey(undefined, undefined), false);
  assert.equal(sameKey({ x: 'a', y: 'b' }, { x: 'a', y: 'b' }), true);
  assert.equal(sameKey({ x: 'a', y: 'b' }, { x: 'a', y: 'c' }), false);
});
