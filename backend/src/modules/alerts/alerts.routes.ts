import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { dbAll, dbGet, dbRun } from '../../db/index.js';
import { requireAuth } from '../../middleware/auth.js';
import { HttpError } from '../../middleware/error-handler.js';
import type { AuthedRequest } from '../../types/index.js';
import { findStock } from '../market/demo-data.js';

export const alertsRouter = Router();
alertsRouter.use(requireAuth);

interface AlertRow {
  id: string;
  user_id: string;
  symbol: string;
  condition_type: 'price_above' | 'price_below' | 'percent_move';
  threshold: number;
  status: 'active' | 'triggered' | 'disabled';
  created_at: string;
}

function enrichAlert(row: AlertRow) {
  const stock = findStock(row.symbol);
  return {
    id: row.id,
    symbol: row.symbol,
    name: stock?.name ?? row.symbol,
    currentPrice: stock?.price ?? null,
    conditionType: row.condition_type,
    threshold: row.threshold,
    status: row.status,
    createdAt: row.created_at,
  };
}

alertsRouter.get('/', (req: AuthedRequest, res) => {
  const rows = dbAll<AlertRow>('SELECT * FROM alerts WHERE user_id = ? ORDER BY created_at DESC', req.userId);
  res.json(rows.map(enrichAlert));
});

const createAlertSchema = z.object({
  symbol: z.string().trim().min(1).max(20),
  conditionType: z.enum(['price_above', 'price_below', 'percent_move']),
  threshold: z.number().positive().max(10_000_000),
});

alertsRouter.post('/', (req: AuthedRequest, res) => {
  const parsed = createAlertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'A valid symbol, condition type, and threshold are required.' });
    return;
  }
  const symbol = parsed.data.symbol.toUpperCase();
  const stock = findStock(symbol);
  if (!stock) throw new HttpError(422, `"${symbol}" is not in the covered sample universe.`);

  const row: AlertRow = {
    id: randomUUID(),
    user_id: req.userId!,
    symbol,
    condition_type: parsed.data.conditionType,
    threshold: parsed.data.threshold,
    status: 'active',
    created_at: new Date().toISOString(),
  };
  dbRun(
    'INSERT INTO alerts (id, user_id, symbol, condition_type, threshold, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    row.id,
    row.user_id,
    row.symbol,
    row.condition_type,
    row.threshold,
    row.status,
    row.created_at,
  );
  res.status(201).json(enrichAlert(row));
});

const updateAlertSchema = z.object({ status: z.enum(['active', 'triggered', 'disabled']) });

alertsRouter.patch('/:id', (req: AuthedRequest, res) => {
  const existing = dbGet<AlertRow>('SELECT * FROM alerts WHERE id = ? AND user_id = ?', req.params.id, req.userId);
  if (!existing) throw new HttpError(404, 'Alert not found.');

  const parsed = updateAlertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'A valid status is required.' });
    return;
  }
  dbRun('UPDATE alerts SET status = ? WHERE id = ?', parsed.data.status, existing.id);
  res.json(enrichAlert({ ...existing, status: parsed.data.status }));
});

alertsRouter.delete('/:id', (req: AuthedRequest, res) => {
  const result = dbRun('DELETE FROM alerts WHERE id = ? AND user_id = ?', req.params.id, req.userId);
  if (result.changes === 0) throw new HttpError(404, 'Alert not found.');
  res.status(204).send();
});
