import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { dbAll, dbRun } from '../../db/index.js';
import { requireAuth } from '../../middleware/auth.js';
import { HttpError } from '../../middleware/error-handler.js';
import type { AuthedRequest } from '../../types/index.js';
import { SECTORS } from '../market/demo-data.js';
import { getStockUniverse } from '../market/live-data.js';

export const screenerRouter = Router();
screenerRouter.use(requireAuth);

interface ScreenerRow {
  id: string;
  user_id: string;
  name: string;
  filters_json: string;
  created_at: string;
}

function serialize(row: ScreenerRow) {
  return { id: row.id, name: row.name, filters: JSON.parse(row.filters_json), createdAt: row.created_at };
}

screenerRouter.get('/', (req: AuthedRequest, res) => {
  const rows = dbAll<ScreenerRow>('SELECT * FROM saved_screeners WHERE user_id = ? ORDER BY created_at DESC', req.userId);
  res.json(rows.map(serialize));
});

const filtersSchema = z.object({
  sector: z.string().optional(),
  minPrice: z.number().optional(),
  maxPrice: z.number().optional(),
  minPe: z.number().optional(),
  maxPe: z.number().optional(),
  minRoe: z.number().optional(),
  minChangePct: z.number().optional(),
  maxChangePct: z.number().optional(),
  trend: z.enum(['up', 'down', 'flat']).optional(),
});

const createSchema = z.object({
  name: z.string().trim().min(1).max(60),
  filters: filtersSchema,
});

screenerRouter.post('/', (req: AuthedRequest, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'A name and valid filters are required.' });
    return;
  }
  const row: ScreenerRow = {
    id: randomUUID(),
    user_id: req.userId!,
    name: parsed.data.name,
    filters_json: JSON.stringify(parsed.data.filters),
    created_at: new Date().toISOString(),
  };
  dbRun(
    'INSERT INTO saved_screeners (id, user_id, name, filters_json, created_at) VALUES (?, ?, ?, ?, ?)',
    row.id,
    row.user_id,
    row.name,
    row.filters_json,
    row.created_at,
  );
  res.status(201).json(serialize(row));
});

screenerRouter.delete('/:id', (req: AuthedRequest, res) => {
  const result = dbRun('DELETE FROM saved_screeners WHERE id = ? AND user_id = ?', req.params.id, req.userId);
  if (result.changes === 0) throw new HttpError(404, 'Saved screener not found.');
  res.status(204).send();
});

screenerRouter.post('/run', async (req: AuthedRequest, res) => {
  const parsed = filtersSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid filters.' });
    return;
  }
  const f = parsed.data;
  const { stocks: universe, live } = await getStockUniverse();
  const results = universe.filter((stock) => {
    if (f.sector && stock.sector !== f.sector) return false;
    if (f.minPrice !== undefined && stock.price < f.minPrice) return false;
    if (f.maxPrice !== undefined && stock.price > f.maxPrice) return false;
    if (f.minPe !== undefined && stock.pe < f.minPe) return false;
    if (f.maxPe !== undefined && stock.pe > f.maxPe) return false;
    if (f.minRoe !== undefined && stock.roe < f.minRoe) return false;
    if (f.minChangePct !== undefined && stock.changePct < f.minChangePct) return false;
    if (f.maxChangePct !== undefined && stock.changePct > f.maxChangePct) return false;
    if (f.trend && stock.trend !== f.trend) return false;
    return true;
  });
  res.json({ count: results.length, results, liveMarketData: live });
});

screenerRouter.get('/meta/sectors', (_req, res) => {
  res.json({ sectors: SECTORS });
});
