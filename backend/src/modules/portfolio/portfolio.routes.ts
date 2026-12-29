import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { dbAll, dbGet, dbRun } from '../../db/index.js';
import { requireAuth } from '../../middleware/auth.js';
import { HttpError } from '../../middleware/error-handler.js';
import type { AuthedRequest } from '../../types/index.js';
import { findStock, type StockRecord } from '../market/demo-data.js';
import { getStockUniverse } from '../market/live-data.js';

export const portfolioRouter = Router();
portfolioRouter.use(requireAuth);

interface HoldingRow {
  id: string;
  user_id: string;
  symbol: string;
  quantity: number;
  avg_price: number;
  created_at: string;
}

function enrichHolding(row: HoldingRow, universe: StockRecord[]) {
  const stock = universe.find((s) => s.symbol.toUpperCase() === row.symbol.toUpperCase());
  const currentPrice = stock?.price ?? row.avg_price;
  const currentValue = row.quantity * currentPrice;
  const investedValue = row.quantity * row.avg_price;
  return {
    id: row.id,
    symbol: row.symbol,
    name: stock?.name ?? row.symbol,
    sector: stock?.sector ?? 'Unknown',
    quantity: row.quantity,
    avgPrice: row.avg_price,
    currentPrice,
    currentValue,
    investedValue,
    pnl: currentValue - investedValue,
    pnlPct: investedValue > 0 ? ((currentValue - investedValue) / investedValue) * 100 : 0,
    createdAt: row.created_at,
  };
}

portfolioRouter.get('/', async (req: AuthedRequest, res) => {
  const rows = dbAll<HoldingRow>(
    'SELECT * FROM portfolio_holdings WHERE user_id = ? ORDER BY created_at DESC',
    req.userId,
  );
  const { stocks: universe } = await getStockUniverse();
  res.json(rows.map((row) => enrichHolding(row, universe)));
});

const createSchema = z.object({
  symbol: z.string().trim().min(1).max(20),
  quantity: z.number().positive().max(1_000_000),
  avgPrice: z.number().positive().max(10_000_000),
});

portfolioRouter.post('/', async (req: AuthedRequest, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid holding.' });
    return;
  }
  const symbol = parsed.data.symbol.toUpperCase();
  if (!findStock(symbol)) {
    throw new HttpError(422, `"${symbol}" is not in the covered sample universe.`);
  }

  const id = randomUUID();
  const createdAt = new Date().toISOString();
  dbRun(
    'INSERT INTO portfolio_holdings (id, user_id, symbol, quantity, avg_price, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    id,
    req.userId,
    symbol,
    parsed.data.quantity,
    parsed.data.avgPrice,
    createdAt,
  );

  const row = dbGet<HoldingRow>('SELECT * FROM portfolio_holdings WHERE id = ?', id)!;
  const { stocks: universe } = await getStockUniverse();
  res.status(201).json(enrichHolding(row, universe));
});

const updateSchema = z.object({
  quantity: z.number().positive().max(1_000_000).optional(),
  avgPrice: z.number().positive().max(10_000_000).optional(),
});

portfolioRouter.patch('/:id', async (req: AuthedRequest, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid update.' });
    return;
  }
  const existing = dbGet<HoldingRow>(
    'SELECT * FROM portfolio_holdings WHERE id = ? AND user_id = ?',
    req.params.id,
    req.userId,
  );
  if (!existing) throw new HttpError(404, 'Holding not found.');

  const quantity = parsed.data.quantity ?? existing.quantity;
  const avgPrice = parsed.data.avgPrice ?? existing.avg_price;
  dbRun('UPDATE portfolio_holdings SET quantity = ?, avg_price = ? WHERE id = ?', quantity, avgPrice, existing.id);

  const row = dbGet<HoldingRow>('SELECT * FROM portfolio_holdings WHERE id = ?', existing.id)!;
  const { stocks: universe } = await getStockUniverse();
  res.json(enrichHolding(row, universe));
});

portfolioRouter.delete('/:id', (req: AuthedRequest, res) => {
  const result = dbRun('DELETE FROM portfolio_holdings WHERE id = ? AND user_id = ?', req.params.id, req.userId);
  if (result.changes === 0) throw new HttpError(404, 'Holding not found.');
  res.status(204).send();
});
