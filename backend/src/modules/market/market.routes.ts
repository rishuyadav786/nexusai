import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { MARKET_INDICES } from './indices-data.js';
import { SECTORS } from './demo-data.js';
import { newsForSymbol, NEWS_ITEMS } from './news-data.js';
import {
  getStockUniverse,
  findStockLive,
  getMarketNews,
  getMarketIndices,
  getLiveCandles,
  searchStocks,
  getQuickQuote,
} from './live-data.js';
import { HttpError } from '../../middleware/error-handler.js';

export const marketRouter = Router();
marketRouter.use(requireAuth);

marketRouter.get('/status', async (_req, res) => {
  const { live } = await getStockUniverse();
  res.json({ liveMarketData: live });
});

marketRouter.get('/indices', async (_req, res) => {
  res.json(await getMarketIndices(MARKET_INDICES));
});

marketRouter.get('/sectors', (_req, res) => {
  res.json(SECTORS);
});

marketRouter.get('/stocks', async (_req, res) => {
  const { stocks } = await getStockUniverse();
  res.json(stocks);
});

marketRouter.get('/stocks/:symbol', async (req, res) => {
  const stock = await findStockLive(req.params.symbol ?? '');
  if (!stock) throw new HttpError(404, 'Symbol not found in the covered universe.');
  res.json(stock);
});

marketRouter.get('/stocks/:symbol/candles', async (req, res) => {
  const stock = await findStockLive(req.params.symbol ?? '');
  if (!stock) throw new HttpError(404, 'Symbol not found in the covered universe.');
  res.json(await getLiveCandles(stock.symbol));
});

marketRouter.get('/search', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  res.json({ results: await searchStocks(q) });
});

marketRouter.get('/quote', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  const quote = await getQuickQuote(q);
  if (!quote) throw new HttpError(404, `No live match found for "${q}".`);
  res.json(quote);
});

marketRouter.get('/news', async (req, res) => {
  const symbol = typeof req.query.symbol === 'string' ? req.query.symbol : undefined;
  if (symbol) {
    res.json(newsForSymbol(symbol));
    return;
  }
  res.json(await getMarketNews(NEWS_ITEMS));
});
