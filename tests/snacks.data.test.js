import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ALLOWED_CATEGORIES,
  SNACKS,
  filterSnacks,
  getCategoryCounts,
  normalizeCategory,
} from '../src/data/snacks.js';

const publicDir = fileURLToPath(new URL('../public', import.meta.url));

test('catalog contains exactly 9 items with 3 per category', () => {
  assert.equal(SNACKS.length, 9);

  const counts = getCategoryCounts();
  assert.deepEqual(counts, {
    all: 9,
    savory: 3,
    sweet: 3,
    drinks: 3,
  });

  const ids = new Set(SNACKS.map((item) => item.id));
  assert.equal(ids.size, 9);
});

test('catalog and all nested snack objects are deeply immutable', () => {
  assert.equal(Object.isFrozen(SNACKS), true);
  assert.equal(Object.isFrozen(ALLOWED_CATEGORIES), true);

  assert.throws(() => {
    SNACKS.push({ id: 'extra' });
  }, TypeError);

  for (const item of SNACKS) {
    assert.equal(Object.isFrozen(item), true);
    assert.throws(() => {
      item.name = 'Mutated';
    }, TypeError);
  }

  const filtered = filterSnacks('savory');
  assert.equal(Object.isFrozen(filtered), true);
  assert.throws(() => {
    filtered[0].tagline = 'Changed';
  }, TypeError);
});

test('every snack references a valid non-empty local image file', () => {
  for (const item of SNACKS) {
    assert.match(item.image, /^\/images\/[a-z0-9-]+\.(jpg|png|webp)$/);
    const diskPath = path.join(publicDir, item.image);
    assert.equal(fs.existsSync(diskPath), true, `Missing image file: ${diskPath}`);
    const stats = fs.statSync(diskPath);
    assert.ok(stats.size > 1024, `Image file unexpectedly small: ${diskPath}`);
  }
});

test('normalizeCategory handles defaults, case-insensitivity, and invalid values', () => {
  assert.equal(normalizeCategory(undefined), 'all');
  assert.equal(normalizeCategory(''), 'all');
  assert.equal(normalizeCategory('  Savory '), 'savory');
  assert.equal(normalizeCategory('SWEET'), 'sweet');
  assert.equal(normalizeCategory('Drinks'), 'drinks');
  assert.equal(normalizeCategory('spicy'), null);
  assert.equal(normalizeCategory(['savory', 'sweet']), null);
});
