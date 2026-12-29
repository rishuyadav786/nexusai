import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth.js';
import { HttpError } from '../../middleware/error-handler.js';
import { findStock, getCandles } from '../market/demo-data.js';

export const strategyRouter = Router();
strategyRouter.use(requireAuth);

interface Trade {
  entryDate: string;
  entryPrice: number;
  exitDate: string;
  exitPrice: number;
  pnlPct: number;
}

function sma(values: number[], period: number, index: number): number | null {
  if (index + 1 < period) return null;
  let sum = 0;
  for (let i = index - period + 1; i <= index; i++) sum += values[i]!;
  return sum / period;
}

const backtestSchema = z.object({
  symbol: z.string().trim().min(1).max(20),
  fastPeriod: z.number().int().min(2).max(60),
  slowPeriod: z.number().int().min(3).max(200),
  initialCapital: z.number().positive().max(100_000_000),
});

strategyRouter.post('/backtest', (req, res) => {
  const parsed = backtestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'A valid symbol, fast/slow MA period, and initial capital are required.' });
    return;
  }
  const { symbol, fastPeriod, slowPeriod, initialCapital } = parsed.data;
  if (fastPeriod >= slowPeriod) {
    throw new HttpError(422, 'The fast MA period must be shorter than the slow MA period.');
  }
  const stock = findStock(symbol);
  if (!stock) throw new HttpError(404, `Unknown symbol "${symbol}".`);

  const candles = getCandles(stock.symbol);
  const closes = candles.map((c) => c.close);

  let inPosition = false;
  let entryPrice = 0;
  let entryDate = '';
  let cash = initialCapital;
  let shares = 0;
  const trades: Trade[] = [];
  const equityCurve: { time: string; equity: number }[] = [];
  let peakEquity = initialCapital;
  let maxDrawdownPct = 0;

  for (let i = 0; i < candles.length; i++) {
    const fast = sma(closes, fastPeriod, i);
    const slow = sma(closes, slowPeriod, i);
    const prevFast = sma(closes, fastPeriod, i - 1);
    const prevSlow = sma(closes, slowPeriod, i - 1);
    const price = closes[i]!;

    if (fast !== null && slow !== null && prevFast !== null && prevSlow !== null) {
      const crossedUp = prevFast <= prevSlow && fast > slow;
      const crossedDown = prevFast >= prevSlow && fast < slow;

      if (!inPosition && crossedUp) {
        shares = cash / price;
        cash = 0;
        inPosition = true;
        entryPrice = price;
        entryDate = candles[i]!.time;
      } else if (inPosition && crossedDown) {
        cash = shares * price;
        trades.push({
          entryDate,
          entryPrice,
          exitDate: candles[i]!.time,
          exitPrice: price,
          pnlPct: ((price - entryPrice) / entryPrice) * 100,
        });
        shares = 0;
        inPosition = false;
      }
    }

    const equity = inPosition ? shares * price : cash;
    equityCurve.push({ time: candles[i]!.time, equity });
    peakEquity = Math.max(peakEquity, equity);
    const drawdownPct = ((peakEquity - equity) / peakEquity) * 100;
    maxDrawdownPct = Math.max(maxDrawdownPct, drawdownPct);
  }

  if (inPosition) {
    const lastPrice = closes[closes.length - 1]!;
    cash = shares * lastPrice;
    trades.push({
      entryDate,
      entryPrice,
      exitDate: candles[candles.length - 1]!.time,
      exitPrice: lastPrice,
      pnlPct: ((lastPrice - entryPrice) / entryPrice) * 100,
    });
  }

  const finalEquity = equityCurve[equityCurve.length - 1]?.equity ?? initialCapital;
  const totalReturnPct = ((finalEquity - initialCapital) / initialCapital) * 100;
  const wins = trades.filter((t) => t.pnlPct > 0).length;

  res.json({
    symbol: stock.symbol,
    fastPeriod,
    slowPeriod,
    initialCapital,
    finalEquity,
    totalReturnPct,
    maxDrawdownPct,
    numTrades: trades.length,
    winRate: trades.length > 0 ? (wins / trades.length) * 100 : 0,
    trades,
    equityCurve,
  });
});
