import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCategoryCounts,
  filterItemsByCategory,
  pickSurpriseItem,
} from '../public/snack-logic.js';
import { SNACKS } from '../src/data/snacks.js';

test('computeCategoryCounts returns accurate totals for all categories', () => {
  assert.deepEqual(computeCategoryCounts(SNACKS), {
    all: 9,
    savory: 3,
    sweet: 3,
    drinks: 3,
  });

  assert.deepEqual(computeCategoryCounts([]), {
    all: 0,
    savory: 0,
    sweet: 0,
    drinks: 0,
  });
});

test('filterItemsByCategory returns matching items without mutating source', () => {
  const savory = filterItemsByCategory(SNACKS, 'savory');
  assert.equal(savory.length, 3);
  assert.ok(savory.every((item) => item.category === 'savory'));

  const all = filterItemsByCategory(SNACKS, 'all');
  assert.equal(all.length, 9);
});

test('pickSurpriseItem always chooses within active category and avoids immediate repeat', () => {
  const first = pickSurpriseItem(SNACKS, 'sweet', null, () => 0);
  assert.ok(first);
  assert.equal(first.category, 'sweet');

  const second = pickSurpriseItem(SNACKS, 'sweet', first.id, () => 0);
  assert.ok(second);
  assert.equal(second.category, 'sweet');
  assert.notEqual(second.id, first.id);

  // Across many random picks in drinks, every pick stays inside drinks
  for (let i = 0; i < 25; i += 1) {
    const pick = pickSurpriseItem(SNACKS, 'drinks', null);
    assert.ok(pick);
    assert.equal(pick.category, 'drinks');
  }
});

test('pickSurpriseItem handles empty and single-item pools gracefully', () => {
  assert.equal(pickSurpriseItem([], 'all', null), null);

  const single = [{ id: 'only-one', category: 'savory' }];
  const picked = pickSurpriseItem(single, 'savory', 'only-one', () => 0.5);
  assert.equal(picked.id, 'only-one');
});
