function deepFreeze(value) {
  if (value === null || typeof value !== 'object') {
    return value;
  }

  for (const key of Object.keys(value)) {
    deepFreeze(value[key]);
  }

  return Object.freeze(value);
}

export const CATEGORY_LABELS = deepFreeze({
  all: 'All',
  savory: 'Savory',
  sweet: 'Sweet',
  drinks: 'Drinks',
});

export const ALLOWED_CATEGORIES = deepFreeze(['all', 'savory', 'sweet', 'drinks']);

export const SNACKS = deepFreeze([
  {
    id: 'crispy-sea-salt-fries',
    name: 'Crispy Sea Salt Fries',
    category: 'savory',
    categoryLabel: 'Savory',
    tagline: 'Golden crinkle-cut fries dusted with flaky sea salt.',
    image: '/images/crispy-sea-salt-fries.jpg',
  },
  {
    id: 'truffle-herb-popcorn',
    name: 'Truffle Herb Popcorn',
    category: 'savory',
    categoryLabel: 'Savory',
    tagline: 'Warm airy kernels tossed in truffle butter and rosemary.',
    image: '/images/truffle-herb-popcorn.jpg',
  },
  {
    id: 'loaded-nacho-bites',
    name: 'Loaded Nacho Bites',
    category: 'savory',
    categoryLabel: 'Savory',
    tagline: 'Crunchy tortilla chips with melted cheddar, jalapeño, and salsa.',
    image: '/images/loaded-nacho-bites.jpg',
  },
  {
    id: 'matcha-cream-mochi',
    name: 'Matcha Cream Mochi',
    category: 'sweet',
    categoryLabel: 'Sweet',
    tagline: 'Pillow-soft rice cake filled with chilled matcha sweet cream.',
    image: '/images/matcha-cream-mochi.jpg',
  },
  {
    id: 'salted-caramel-brownie',
    name: 'Salted Caramel Brownie',
    category: 'sweet',
    categoryLabel: 'Sweet',
    tagline: 'Fudgy dark chocolate square swirled with warm caramel.',
    image: '/images/salted-caramel-brownie.jpg',
  },
  {
    id: 'strawberry-shortcake-cup',
    name: 'Strawberry Shortcake Cup',
    category: 'sweet',
    categoryLabel: 'Sweet',
    tagline: 'Fresh glazed strawberries layered over vanilla sponge and cream.',
    image: '/images/strawberry-shortcake-cup.jpg',
  },
  {
    id: 'iced-mango-matcha',
    name: 'Iced Mango Matcha',
    category: 'drinks',
    categoryLabel: 'Drinks',
    tagline: 'Ceremonial matcha layered over sweet mango purée and oat milk.',
    image: '/images/iced-mango-matcha.jpg',
  },
  {
    id: 'cold-brew-oat-latte',
    name: 'Cold Brew Oat Latte',
    category: 'drinks',
    categoryLabel: 'Drinks',
    tagline: 'Slow-steeped dark roast poured over creamy chilled oat milk.',
    image: '/images/cold-brew-oat-latte.jpg',
  },
  {
    id: 'yuzu-sparkling-lemonade',
    name: 'Yuzu Sparkling Lemonade',
    category: 'drinks',
    categoryLabel: 'Drinks',
    tagline: 'Bright citrus fizz with crushed ice and fresh yuzu zest.',
    image: '/images/yuzu-sparkling-lemonade.jpg',
  },
]);

export function normalizeCategory(rawCategory) {
  if (rawCategory === undefined || rawCategory === null || rawCategory === '') {
    return 'all';
  }
  if (typeof rawCategory !== 'string') {
    return null;
  }
  const normalized = rawCategory.trim().toLowerCase();
  return ALLOWED_CATEGORIES.includes(normalized) ? normalized : null;
}

export function getCategoryCounts(items = SNACKS) {
  const counts = {
    all: items.length,
    savory: 0,
    sweet: 0,
    drinks: 0,
  };

  for (const item of items) {
    if (Object.hasOwn(counts, item.category)) {
      counts[item.category] += 1;
    }
  }

  return Object.freeze(counts);
}

export function filterSnacks(category = 'all') {
  const normalized = normalizeCategory(category);
  if (!normalized) {
    return null;
  }

  const matched =
    normalized === 'all'
      ? SNACKS
      : SNACKS.filter((item) => item.category === normalized);

  return Object.freeze(matched.map((item) => Object.freeze({ ...item })));
}
