export const VALID_CATEGORIES = Object.freeze(['all', 'savory', 'sweet', 'drinks']);

export function computeCategoryCounts(items) {
  const counts = {
    all: Array.isArray(items) ? items.length : 0,
    savory: 0,
    sweet: 0,
    drinks: 0,
  };

  if (!Array.isArray(items)) {
    return Object.freeze(counts);
  }

  for (const item of items) {
    if (item && Object.hasOwn(counts, item.category)) {
      counts[item.category] += 1;
    }
  }

  return Object.freeze(counts);
}

export function filterItemsByCategory(items, category = 'all') {
  if (!Array.isArray(items)) {
    return Object.freeze([]);
  }

  const normalized = typeof category === 'string' ? category.trim().toLowerCase() : 'all';
  if (normalized === 'all') {
    return Object.freeze([...items]);
  }

  return Object.freeze(items.filter((item) => item.category === normalized));
}

export function pickSurpriseItem(items, activeCategory = 'all', lastPickedId = null, rng = Math.random) {
  const candidates = filterItemsByCategory(items, activeCategory);
  if (candidates.length === 0) {
    return null;
  }

  const pool =
    candidates.length > 1 && lastPickedId
      ? candidates.filter((item) => item.id !== lastPickedId)
      : candidates;

  const effectivePool = pool.length > 0 ? pool : candidates;
  const raw = typeof rng === 'function' ? rng() : Math.random();
  const clamped = Math.min(Math.max(raw, 0), 0.9999999999);
  const index = Math.floor(clamped * effectivePool.length);

  return effectivePool[index];
}
