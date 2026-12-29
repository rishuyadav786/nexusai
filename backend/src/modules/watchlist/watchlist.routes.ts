import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { dbAll, dbGet, dbRun } from '../../db/index.js';
import { requireAuth } from '../../middleware/auth.js';
import { HttpError } from '../../middleware/error-handler.js';
import type { AuthedRequest } from '../../types/index.js';
import { findStock, type StockRecord } from '../market/demo-data.js';
import { getStockUniverse } from '../market/live-data.js';

export const watchlistRouter = Router();
watchlistRouter.use(requireAuth);

interface WatchlistRow {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
}
interface WatchlistItemRow {
  id: string;
  watchlist_id: string;
  symbol: string;
  created_at: string;
}

function enrichItem(row: WatchlistItemRow, universe: StockRecord[]) {
  const stock = universe.find((s) => s.symbol.toUpperCase() === row.symbol.toUpperCase());
  return {
    id: row.id,
    symbol: row.symbol,
    name: stock?.name ?? row.symbol,
    price: stock?.price ?? null,
    changePct: stock?.changePct ?? null,
  };
}

function serializeWatchlist(row: WatchlistRow, universe: StockRecord[]) {
  const items = dbAll<WatchlistItemRow>(
    'SELECT * FROM watchlist_items WHERE watchlist_id = ? ORDER BY created_at ASC',
    row.id,
  );
  return { id: row.id, name: row.name, createdAt: row.created_at, items: items.map((item) => enrichItem(item, universe)) };
}

watchlistRouter.get('/', async (req: AuthedRequest, res) => {
  const rows = dbAll<WatchlistRow>('SELECT * FROM watchlists WHERE user_id = ? ORDER BY created_at ASC', req.userId);
  const { stocks: universe } = await getStockUniverse();
  res.json(rows.map((row) => serializeWatchlist(row, universe)));
});

const createListSchema = z.object({ name: z.string().trim().min(1).max(60) });

watchlistRouter.post('/', async (req: AuthedRequest, res) => {
  const parsed = createListSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'A watchlist name is required.' });
    return;
  }
  const id = randomUUID();
  const createdAt = new Date().toISOString();
  dbRun('INSERT INTO watchlists (id, user_id, name, created_at) VALUES (?, ?, ?, ?)', id, req.userId, parsed.data.name, createdAt);
  const { stocks: universe } = await getStockUniverse();
  res
    .status(201)
    .json(serializeWatchlist({ id, user_id: req.userId!, name: parsed.data.name, created_at: createdAt }, universe));
});

watchlistRouter.delete('/:id', (req: AuthedRequest, res) => {
  const result = dbRun('DELETE FROM watchlists WHERE id = ? AND user_id = ?', req.params.id, req.userId);
  if (result.changes === 0) throw new HttpError(404, 'Watchlist not found.');
  res.status(204).send();
});

const addItemSchema = z.object({ symbol: z.string().trim().min(1).max(20) });

watchlistRouter.post('/:id/items', async (req: AuthedRequest, res) => {
  const list = dbGet<WatchlistRow>('SELECT * FROM watchlists WHERE id = ? AND user_id = ?', req.params.id, req.userId);
  if (!list) throw new HttpError(404, 'Watchlist not found.');

  const parsed = addItemSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'A symbol is required.' });
    return;
  }
  const symbol = parsed.data.symbol.toUpperCase();
  if (!findStock(symbol)) throw new HttpError(422, `"${symbol}" is not in the covered sample universe.`);

  dbRun(
    'INSERT INTO watchlist_items (id, watchlist_id, symbol, created_at) VALUES (?, ?, ?, ?)',
    randomUUID(),
    list.id,
    symbol,
    new Date().toISOString(),
  );
  const { stocks: universe } = await getStockUniverse();
  res.status(201).json(serializeWatchlist(list, universe));
});

watchlistRouter.delete('/:id/items/:itemId', async (req: AuthedRequest, res) => {
  const list = dbGet<WatchlistRow>('SELECT * FROM watchlists WHERE id = ? AND user_id = ?', req.params.id, req.userId);
  if (!list) throw new HttpError(404, 'Watchlist not found.');

  dbRun('DELETE FROM watchlist_items WHERE id = ? AND watchlist_id = ?', req.params.itemId, list.id);
  const { stocks: universe } = await getStockUniverse();
  res.json(serializeWatchlist(list, universe));
});
