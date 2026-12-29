/**
 * Shared fetch helper for Yahoo Finance's public chart endpoint — unofficial
 * and undocumented, used by both the index and stock quote clients below. No
 * licensed data contract backs it; it can rate-limit or change shape without
 * notice. Requires no API key, unlike stock.indianapi.in.
 */

const CACHE_TTL_MS = 3 * 60 * 1000;
const cache = new Map<string, { data: YahooChartQuote; expiresAt: number }>();

export interface YahooCandle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface YahooChartQuote {
  price: number;
  changePct: number;
  change: number;
  dayHigh?: number;
  dayLow?: number;
  yearHigh?: number;
  yearLow?: number;
  volume?: number;
  spark: number[];
  /** Full daily OHLCV history for the requested range — the same real bars the sparkline/overlay are drawn from. */
  series: YahooCandle[];
}

interface YahooChartResponse {
  chart: {
    result?: Array<{
      meta: {
        regularMarketPrice: number;
        fulldayChangePercent: number;
        fulldayChange: number;
        regularMarketDayHigh?: number;
        regularMarketDayLow?: number;
        fiftyTwoWeekHigh?: number;
        fiftyTwoWeekLow?: number;
        regularMarketVolume?: number;
      };
      timestamp?: number[];
      indicators: {
        quote: Array<{
          open: Array<number | null>;
          high: Array<number | null>;
          low: Array<number | null>;
          close: Array<number | null>;
          volume: Array<number | null>;
        }>;
      };
    }>;
  };
}

export async function fetchYahooChart(yahooSymbol: string): Promise<YahooChartQuote> {
  const cached = cache.get(yahooSymbol);
  if (cached && cached.expiresAt > Date.now()) return cached.data;

  const res = await fetch(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?interval=1d&range=6mo`,
    { headers: { 'User-Agent': 'Mozilla/5.0' } },
  );
  if (!res.ok) throw new Error(`Yahoo Finance ${yahooSymbol} responded ${res.status}`);

  const data = (await res.json()) as YahooChartResponse;
  const result = data.chart.result?.[0];
  if (!result) throw new Error(`Yahoo Finance ${yahooSymbol} returned no result`);

  const timestamps = result.timestamp ?? [];
  const bars = result.indicators.quote[0];
  const series: YahooCandle[] = [];
  for (let i = 0; i < timestamps.length; i++) {
    const ts = timestamps[i];
    const open = bars?.open[i];
    const high = bars?.high[i];
    const low = bars?.low[i];
    const close = bars?.close[i];
    const volume = bars?.volume[i];
    if (ts == null || open == null || high == null || low == null || close == null) continue;
    series.push({
      time: new Date(ts * 1000).toISOString().slice(0, 10),
      open,
      high,
      low,
      close,
      volume: volume ?? 0,
    });
  }

  const quote: YahooChartQuote = {
    price: result.meta.regularMarketPrice,
    changePct: result.meta.fulldayChangePercent,
    change: result.meta.fulldayChange,
    dayHigh: result.meta.regularMarketDayHigh,
    dayLow: result.meta.regularMarketDayLow,
    yearHigh: result.meta.fiftyTwoWeekHigh,
    yearLow: result.meta.fiftyTwoWeekLow,
    volume: result.meta.regularMarketVolume,
    spark: series.map((c) => c.close).slice(-12),
    series,
  };

  cache.set(yahooSymbol, { data: quote, expiresAt: Date.now() + CACHE_TTL_MS });
  return quote;
}
