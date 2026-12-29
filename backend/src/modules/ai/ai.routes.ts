import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth.js';
import { generateMarketSummary, generateStockAnalysis, runChat } from './ai.service.js';
import { MARKET_INDICES } from '../market/indices-data.js';
import { NEWS_ITEMS } from '../market/news-data.js';
import { getStockUniverse, getMarketIndices, getMarketNews } from '../market/live-data.js';

export const aiRouter = Router();
aiRouter.use(requireAuth);

const chatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().min(1).max(4000),
      }),
    )
    .min(1)
    .max(30),
});

aiRouter.post('/chat', async (req, res) => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid chat payload.' });
    return;
  }
  const result = await runChat(parsed.data.messages);
  res.json(result);
});

aiRouter.get('/stock-analysis/:symbol', async (req, res) => {
  const report = await generateStockAnalysis(req.params.symbol ?? '');
  res.json(report);
});

aiRouter.get('/market-summary', async (_req, res) => {
  const [{ stocks, live: liveStocks }, { indices, live: liveIndices }, news] = await Promise.all([
    getStockUniverse(),
    getMarketIndices(MARKET_INDICES),
    getMarketNews(NEWS_ITEMS),
  ]);
  const isLive = liveStocks && liveIndices;
  const topMovers = [...stocks].sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct)).slice(0, 6);
  const summary = await generateMarketSummary(
    {
      indices,
      topMovers: topMovers.map((s) => ({ symbol: s.symbol, name: s.name, sector: s.sector, changePct: s.changePct })),
      recentNews: news.slice(0, 5).map((n) => ({ headline: n.headline, sentiment: n.sentiment })),
    },
    isLive,
  );
  res.json({ summary, liveMarketData: isLive });
});
