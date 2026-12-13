import express from 'express';
import { fileURLToPath } from 'node:url';
import {
  ALLOWED_CATEGORIES,
  filterSnacks,
  getCategoryCounts,
  normalizeCategory,
} from './data/snacks.js';

const publicDir = fileURLToPath(new URL('../public', import.meta.url));

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.static(publicDir));

  app.get('/get', (req, res) => {
    const normalizedCategory = normalizeCategory(req.query.category);

    if (!normalizedCategory) {
      return res.status(400).json({
        error: 'Invalid category',
        allowed: ALLOWED_CATEGORIES,
      });
    }

    const items = filterSnacks(normalizedCategory);
    const counts = getCategoryCounts();

    res.set('Cache-Control', 'no-store');
    return res.status(200).json({
      category: normalizedCategory,
      total: items.length,
      counts,
      items,
    });
  });

  app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  return app;
}

const app = createApp();
export default app;
