import {
  computeCategoryCounts,
  filterItemsByCategory,
  pickSurpriseItem,
} from './snack-logic.js';

const state = {
  items: Object.freeze([]),
  activeCategory: 'all',
  selectedId: null,
  lastPickedId: null,
};

const CATEGORY_MESSAGES = Object.freeze({
  all: 'Hi friend! Pick a cozy craving—or tap Surprise Me for a magical snack pick!',
  savory: 'Crunchy, toasty, and savory! Which cozy bite is calling your name?',
  sweet: 'Ooh, sweet treat time! Something soft, rich, and berry-nice awaits.',
  drinks: 'Sip, sip, hooray! Chilled café drinks to brighten your afternoon.',
});

const CATEGORY_EMOJI_ICONS = Object.freeze({
  savory: '🧀',
  sweet: '🍓',
  drinks: '🧋',
});

const CONFETTI_COLORS = Object.freeze([
  '#FFE07D',
  '#FFB685',
  '#FF8C5A',
  '#FF9EB5',
  '#FF7096',
  '#8EE0BA',
]);

const gridEl = document.getElementById('snack-grid');
const filterGroupEl = document.getElementById('filter-group');
const surpriseBtn = document.getElementById('surprise-btn');
const surpriseBannerEl = document.getElementById('surprise-banner');
const surpriseNameEl = document.getElementById('surprise-name');
const surpriseTaglineEl = document.getElementById('surprise-tagline');
const clearSurpriseBtn = document.getElementById('clear-surprise-btn');
const errorBannerEl = document.getElementById('error-banner');
const errorMessageEl = document.getElementById('error-message');
const retryBtn = document.getElementById('retry-btn');
const loadingStateEl = document.getElementById('loading-state');
const mascotEl = document.getElementById('cheese-mascot');
const mascotSpeechEl = document.getElementById('mascot-speech');
const questCounterEl = document.getElementById('quest-counter');
const confettiLayerEl = document.getElementById('confetti-layer');

function setMascotMood(mood, speechText) {
  if (mascotEl) {
    mascotEl.classList.remove('is-idle', 'is-loading', 'is-delighted', 'is-error');
    mascotEl.classList.add(`is-${mood}`);
  }
  if (mascotSpeechEl && speechText) {
    mascotSpeechEl.textContent = speechText;
  }
}

function launchConfettiBurst() {
  if (!confettiLayerEl) {
    return;
  }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const rect = surpriseBtn.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;

  const fragment = document.createDocumentFragment();
  const count = 26;

  for (let i = 0; i < count; i += 1) {
    const piece = document.createElement('span');
    piece.className = i % 3 === 0 ? 'confetti-piece is-circle' : 'confetti-piece';

    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const distance = 90 + Math.random() * 140;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - 50 + Math.random() * 110;
    const rot = `${Math.round((Math.random() - 0.5) * 520)}deg`;
    const dur = `${820 + Math.round(Math.random() * 480)}ms`;

    piece.style.backgroundColor = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    piece.style.setProperty('--x0', `${Math.round(originX)}px`);
    piece.style.setProperty('--y0', `${Math.round(originY)}px`);
    piece.style.setProperty('--x1', `${Math.round(originX + dx)}px`);
    piece.style.setProperty('--y1', `${Math.round(originY + dy)}px`);
    piece.style.setProperty('--rot', rot);
    piece.style.setProperty('--dur', dur);

    piece.addEventListener('animationend', () => piece.remove(), { once: true });
    fragment.appendChild(piece);
  }

  confettiLayerEl.appendChild(fragment);
}

function buildFallbackSvgDataUri(title) {
  const safeTitle = String(title || 'Snack').replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300">
    <rect width="400" height="300" fill="#fef1c6"/>
    <circle cx="200" cy="126" r="46" fill="#ffd6e0"/>
    <text x="200" y="138" text-anchor="middle" font-family="sans-serif" font-size="30" fill="#4a312c">★</text>
    <text x="200" y="210" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="700" fill="#4a312c">${safeTitle}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function updateCounts(counts) {
  for (const [category, count] of Object.entries(counts)) {
    const badge = filterGroupEl.querySelector(`[data-count="${category}"]`);
    if (badge) {
      badge.textContent = String(count);
    }
  }
  if (questCounterEl) {
    const total = Number(counts.all) || 0;
    questCounterEl.textContent = total === 1 ? '1 Cozy Treat' : `${total} Cozy Treats`;
  }
}

function updateActiveFilterButtons() {
  const buttons = filterGroupEl.querySelectorAll('.filter-pill');
  for (const button of buttons) {
    const isActive = button.dataset.category === state.activeCategory;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  }
}

function updateSurpriseBanner() {
  if (!state.selectedId) {
    surpriseBannerEl.hidden = true;
    surpriseNameEl.textContent = '';
    surpriseTaglineEl.textContent = '';
    return;
  }

  const picked = state.items.find((item) => item.id === state.selectedId);
  if (!picked) {
    surpriseBannerEl.hidden = true;
    return;
  }

  surpriseNameEl.textContent = `${picked.name} (${picked.categoryLabel})`;
  surpriseTaglineEl.textContent = picked.tagline;
  surpriseBannerEl.hidden = false;
}

function createSnackCard(item) {
  const isHighlighted = item.id === state.selectedId;
  const article = document.createElement('article');
  article.className = isHighlighted ? 'snack-card is-highlighted' : 'snack-card';
  article.dataset.snackId = item.id;
  article.dataset.category = item.category;

  const imageWrap = document.createElement('div');
  imageWrap.className = 'card-image-wrap';

  const img = document.createElement('img');
  img.className = 'card-image';
  img.src = item.image;
  img.alt = item.name;
  img.loading = 'eager';
  img.decoding = 'async';
  img.addEventListener(
    'error',
    () => {
      if (img.dataset.fallbackApplied === 'true') {
        return;
      }
      img.dataset.fallbackApplied = 'true';
      img.src = buildFallbackSvgDataUri(item.name);
      imageWrap.classList.add('is-fallback');
    },
    { once: true }
  );

  imageWrap.appendChild(img);

  if (isHighlighted) {
    const pickPill = document.createElement('span');
    pickPill.className = 'card-pick-pill';
    pickPill.textContent = '★ Quest Pick!';
    imageWrap.appendChild(pickPill);
  }

  const body = document.createElement('div');
  body.className = 'card-body';

  const headerRow = document.createElement('div');
  headerRow.className = 'card-header-row';

  const title = document.createElement('h2');
  title.className = 'card-title';
  title.textContent = item.name;

  const badge = document.createElement('span');
  badge.className = `category-badge is-${item.category}`;
  const icon = CATEGORY_EMOJI_ICONS[item.category] || '✦';
  badge.textContent = `${icon} ${item.categoryLabel}`;

  headerRow.append(title, badge);

  const tagline = document.createElement('p');
  tagline.className = 'card-tagline';
  tagline.textContent = item.tagline;

  body.append(headerRow, tagline);
  article.append(imageWrap, body);
  return article;
}

function renderSnacks() {
  const visibleItems = filterItemsByCategory(state.items, state.activeCategory);
  gridEl.replaceChildren(...visibleItems.map(createSnackCard));
  surpriseBtn.disabled = visibleItems.length === 0;
  updateActiveFilterButtons();
  updateSurpriseBanner();
}

function setError(message) {
  errorMessageEl.textContent = message;
  errorBannerEl.hidden = false;
  loadingStateEl.hidden = true;
  surpriseBtn.disabled = true;
  surpriseBannerEl.hidden = true;
  setMascotMood('error', 'Uh-oh! The snack tray slipped… tap Retry and I’ll bring it right back!');
}

function clearError() {
  errorBannerEl.hidden = true;
  errorMessageEl.textContent = '';
}

async function loadSnacks() {
  clearError();
  loadingStateEl.hidden = false;
  surpriseBtn.disabled = true;
  setMascotMood('loading', 'Warming up the café oven… setting out fresh snacks!');

  try {
    const response = await fetch('/get', {
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Server responded with status ${response.status}`);
    }

    const payload = await response.json();
    if (!payload || !Array.isArray(payload.items)) {
      throw new Error('Unexpected response format from /get');
    }

    state.items = Object.freeze(payload.items.map((item) => Object.freeze({ ...item })));
    state.selectedId = null;

    const counts = payload.counts || computeCategoryCounts(state.items);
    updateCounts(counts);

    loadingStateEl.hidden = true;
    setMascotMood('idle', CATEGORY_MESSAGES[state.activeCategory] || CATEGORY_MESSAGES.all);
    renderSnacks();
  } catch (error) {
    state.items = Object.freeze([]);
    gridEl.replaceChildren();
    updateCounts(computeCategoryCounts([]));
    setError(error instanceof Error ? error.message : 'Unable to reach /get.');
  }
}

filterGroupEl.addEventListener('click', (event) => {
  const button = event.target.closest('.filter-pill');
  if (!button) {
    return;
  }

  const nextCategory = button.dataset.category;
  if (!nextCategory || nextCategory === state.activeCategory) {
    return;
  }

  state.activeCategory = nextCategory;
  state.selectedId = null;
  setMascotMood('idle', CATEGORY_MESSAGES[nextCategory] || CATEGORY_MESSAGES.all);
  renderSnacks();
});

surpriseBtn.addEventListener('click', () => {
  const pick = pickSurpriseItem(state.items, state.activeCategory, state.lastPickedId);
  if (!pick) {
    return;
  }

  state.selectedId = pick.id;
  state.lastPickedId = pick.id;

  // Retrigger delighted hop animation cleanly on consecutive clicks
  if (mascotEl) {
    mascotEl.classList.remove('is-delighted');
    void mascotEl.offsetWidth;
  }
  setMascotMood('delighted', `Ta-da! Chizu picked ${pick.name} just for you! ✨`);
  launchConfettiBurst();
  renderSnacks();

  const cardEl = gridEl.querySelector(`[data-snack-id="${CSS.escape(pick.id)}"]`);
  if (cardEl && typeof cardEl.scrollIntoView === 'function') {
    cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
});

clearSurpriseBtn.addEventListener('click', () => {
  state.selectedId = null;
  setMascotMood('idle', CATEGORY_MESSAGES[state.activeCategory] || CATEGORY_MESSAGES.all);
  renderSnacks();
});

retryBtn.addEventListener('click', () => {
  loadSnacks();
});

loadSnacks();
