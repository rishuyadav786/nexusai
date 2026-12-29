import { STOCK_UNIVERSE, getCandles, type Candle, type StockRecord } from './demo-data.js';
import type { MarketIndex } from './indices-data.js';
import type { NewsItem } from './news-data.js';
import {
  fetchMarketNews,
  fetchStockDetails,
  fetchStockDetailsSafe,
  findMetric,
  isIndianStockApiConfigured,
  type IndianApiStockDetails,
} from './indian-api-client.js';
import { fetchIndexQuote } from './yahoo-index-client.js';
import { fetchStockQuote } from './yahoo-stock-client.js';
import type { YahooChartQuote } from './yahoo-client.js';

/**
 * Overlays real price/change/volume/spark from Yahoo Finance (no API key
 * needed) and real fundamentals ratios from stock.indianapi.in (when
 * configured) onto the fixed demo stock universe, and swaps the general news
 * feed for real articles. Any stock whose live lookup fails keeps its demo
 * values for that field rather than breaking the page.
 */

const LIVE_TTL_MS = 3 * 60 * 1000;

let stocksCache: { data: { stocks: StockRecord[]; live: boolean }; expiresAt: number } | null = null;

function trendFor(changePct: number): StockRecord['trend'] {
  if (changePct > 0.05) return 'up';
  if (changePct < -0.05) return 'down';
  return 'flat';
}

/**
 * Real 5/10/20/50/100/300-day moving averages from stock.indianapi.in, used
 * as an honest (if coarse) trend sparkline — not daily closes, but genuine
 * live figures rather than invented ones.
 */
function sparkFrom(details: IndianApiStockDetails, currentPrice: number, fallback: number[]): number[] {
  const points = details.stockTechnicalData ?? [];
  const sorted = [...points].sort((a, b) => (b.days ?? 0) - (a.days ?? 0));
  const values = sorted
    .map((p) => Number(p.nsePrice))
    .filter((v) => Number.isFinite(v));
  if (values.length < 3) return fallback;
  return [...values, currentPrice];
}

function overlayFundamentals(stock: StockRecord, details: IndianApiStockDetails): StockRecord {
  const reusable = details.stockDetailsReusableData;
  const price = Number(reusable?.price ?? details.currentPrice?.NSE ?? details.currentPrice?.BSE);
  const changePct = Number(reusable?.percentChange ?? details.percentChange);
  if (!Number.isFinite(price) || !Number.isFinite(changePct)) return stock;

  const marketCapCr = Number(reusable?.marketCap);
  const pe = Number(reusable?.pPerEBasicExcludingExtraordinaryItemsTTM);
  const dividendYieldPct = Number(reusable?.currentDividendYieldCommonStockPrimaryIssueLTM);
  const debtToEquity = Number(reusable?.totalDebtPerTotalEquityMostRecentQuarter);

  const km = details.keyMetrics;
  const pb = findMetric(km?.valuation, 'priceToBookMostRecentQuarter');
  const roe = findMetric(km?.mgmtEffectiveness, 'returnOnAverageEquityTrailing12Month');
  // No ROCE field is exposed — Return on Investment (trailing 12m) is the closest proxy available.
  const roce = findMetric(km?.mgmtEffectiveness, 'returnOnInvestmentTrailing12Month');
  const eps = findMetric(km?.persharedata, 'ePSIncludingExtraOrdinaryItemsTrailing12Month');
  const revenueGrowthPct = findMetric(km?.growth, 'revenueChangePercentTTMPOverTTM');
  // No direct net-profit-growth% field — EPS change % (TTM over TTM) is the closest proxy available.
  const profitGrowthPct = findMetric(km?.growth, 'ePSChangePercentTTMOverTTM');

  return {
    ...stock,
    price,
    changePct,
    trend: trendFor(changePct),
    marketCapCr: Number.isFinite(marketCapCr) ? marketCapCr : stock.marketCapCr,
    pe: Number.isFinite(pe) ? pe : stock.pe,
    dividendYieldPct: Number.isFinite(dividendYieldPct) ? dividendYieldPct : stock.dividendYieldPct,
    debtToEquity: Number.isFinite(debtToEquity) ? debtToEquity : stock.debtToEquity,
    pb: pb ?? stock.pb,
    roe: roe ?? stock.roe,
    roce: roce ?? stock.roce,
    eps: eps ?? stock.eps,
    revenueGrowthPct: revenueGrowthPct ?? stock.revenueGrowthPct,
    profitGrowthPct: profitGrowthPct ?? stock.profitGrowthPct,
    spark: sparkFrom(details, price, stock.spark),
  };
}

/** Yahoo's quote takes precedence over indianapi's for price/change/volume/spark — it's drawn from genuine daily closes rather than moving averages, and needs no API key. */
function overlayPrice(stock: StockRecord, quote: YahooChartQuote): StockRecord {
  return {
    ...stock,
    price: quote.price,
    changePct: quote.changePct,
    trend: trendFor(quote.changePct),
    volume: quote.volume ?? stock.volume,
    spark: quote.spark.length >= 3 ? quote.spark : stock.spark,
  };
}

export async function getStockUniverse(): Promise<{ stocks: StockRecord[]; live: boolean }> {
  if (stocksCache && stocksCache.expiresAt > Date.now()) return stocksCache.data;

  const fundamentalsSettled = isIndianStockApiConfigured()
    ? await Promise.allSettled(STOCK_UNIVERSE.map((s) => fetchStockDetails(s.name)))
    : null;
  const priceSettled = await Promise.allSettled(STOCK_UNIVERSE.map((s) => fetchStockQuote(s.symbol)));

  let anyPriceLive = false;
  const stocks = STOCK_UNIVERSE.map((stock, i) => {
    let merged = stock;

    const fundamentalsResult = fundamentalsSettled?.[i];
    if (fundamentalsResult && fundamentalsResult.status === 'fulfilled') {
      merged = overlayFundamentals(merged, fundamentalsResult.value);
    }

    const priceResult = priceSettled[i];
    if (priceResult && priceResult.status === 'fulfilled') {
      anyPriceLive = true;
      merged = overlayPrice(merged, priceResult.value);
    }

    return merged;
  });

  const result = { stocks, live: anyPriceLive };
  stocksCache = { data: result, expiresAt: Date.now() + LIVE_TTL_MS };
  return result;
}

export async function findStockLive(symbol: string): Promise<StockRecord | undefined> {
  const { stocks } = await getStockUniverse();
  return stocks.find((s) => s.symbol.toUpperCase() === symbol.toUpperCase());
}

/**
 * Real daily OHLCV history from Yahoo (same call as the price overlay — see
 * overlayPrice), so the chart matches the live price shown elsewhere instead
 * of demo-data.ts's synthetic candles. Falls back to the synthetic series on
 * any failure so the chart still renders something.
 */
export async function getLiveCandles(symbol: string): Promise<Candle[]> {
  try {
    const quote = await fetchStockQuote(symbol);
    if (quote.series.length >= 5) return quote.series;
  } catch {
    // fall through to demo candles
  }
  return getCandles(symbol);
}

let indicesCache: { data: { indices: MarketIndex[]; live: boolean }; expiresAt: number } | null = null;

/**
 * Overlays real quotes (from Yahoo Finance — see yahoo-index-client.ts) onto
 * the demo index list. `live` reflects whether at least one index quote
 * actually came through this call, not just whether the feature is wired
 * up, since there's no API key to gate on here.
 */
export async function getMarketIndices(fallback: MarketIndex[]): Promise<{ indices: MarketIndex[]; live: boolean }> {
  if (indicesCache && indicesCache.expiresAt > Date.now()) return indicesCache.data;

  const settled = await Promise.allSettled(fallback.map((idx) => fetchIndexQuote(idx.symbol)));
  let anyLive = false;

  const indices = fallback.map((idx, i) => {
    const result = settled[i];
    if (!result || result.status !== 'fulfilled') return idx;
    anyLive = true;
    const q = result.value;
    const merged: MarketIndex = {
      ...idx,
      value: q.price,
      change: q.change,
      changePct: q.changePct,
      trend: trendFor(q.changePct),
      spark: q.spark.length >= 3 ? q.spark : idx.spark,
    };
    return merged;
  });

  const result = { indices, live: anyLive };
  indicesCache = { data: result, expiresAt: Date.now() + LIVE_TTL_MS };
  return result;
}

export interface SearchResult {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  changePct: number;
  source: 'covered' | 'live';
}

function symbolFromDetails(details: IndianApiStockDetails, fallback: string): string {
  return (
    details.companyProfile?.exchangeCodeNse ??
    details.companyProfile?.exchangeCodeBse ??
    fallback.trim().toUpperCase().replace(/\s+/g, '')
  );
}

/**
 * Substring match against the curated universe (fast, always available),
 * plus — when a live API key is configured — one best-effort live lookup
 * for any other real NSE/BSE company, so search isn't limited to the 18
 * symbols the rest of the app has rich demo/live data for.
 */
export async function searchStocks(query: string): Promise<SearchResult[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const { stocks: universe } = await getStockUniverse();
  const covered: SearchResult[] = universe
    .filter((s) => s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q))
    .slice(0, 6)
    .map((s) => ({ symbol: s.symbol, name: s.name, sector: s.sector, price: s.price, changePct: s.changePct, source: 'covered' }));

  if (!isIndianStockApiConfigured() || q.length < 3) return covered;

  const details = await fetchStockDetailsSafe(query.trim());
  if (!details) return covered;

  const symbol = symbolFromDetails(details, query);
  if (covered.some((c) => c.symbol === symbol)) return covered;

  const price = Number(details.stockDetailsReusableData?.price ?? details.currentPrice?.NSE ?? details.currentPrice?.BSE);
  const changePct = Number(details.stockDetailsReusableData?.percentChange ?? details.percentChange);
  if (!Number.isFinite(price) || !Number.isFinite(changePct)) return covered;

  return [
    ...covered,
    { symbol, name: details.companyName ?? query.trim(), sector: details.industry ?? 'Unknown', price, changePct, source: 'live' },
  ];
}

export interface QuickQuote {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  changePct: number;
  marketCapCr: number | null;
  pe: number | null;
  yearHigh: number | null;
  yearLow: number | null;
}

/** Full-detail live lookup for a company outside the curated universe, for the search result "quick quote" view. */
export async function getQuickQuote(query: string): Promise<QuickQuote | undefined> {
  if (!isIndianStockApiConfigured()) return undefined;
  const details = await fetchStockDetailsSafe(query.trim());
  if (!details) return undefined;

  const price = Number(details.stockDetailsReusableData?.price ?? details.currentPrice?.NSE ?? details.currentPrice?.BSE);
  const changePct = Number(details.stockDetailsReusableData?.percentChange ?? details.percentChange);
  if (!Number.isFinite(price) || !Number.isFinite(changePct)) return undefined;

  const marketCapCr = Number(details.stockDetailsReusableData?.marketCap);
  const pe = Number(details.stockDetailsReusableData?.pPerEBasicExcludingExtraordinaryItemsTTM);
  const yearHigh = Number(details.yearHigh);
  const yearLow = Number(details.yearLow);

  return {
    symbol: symbolFromDetails(details, query),
    name: details.companyName ?? query.trim(),
    sector: details.industry ?? 'Unknown',
    price,
    changePct,
    marketCapCr: Number.isFinite(marketCapCr) ? marketCapCr : null,
    pe: Number.isFinite(pe) ? pe : null,
    yearHigh: Number.isFinite(yearHigh) ? yearHigh : null,
    yearLow: Number.isFinite(yearLow) ? yearLow : null,
  };
}

let newsCache: { data: NewsItem[]; expiresAt: number } | null = null;

export async function getMarketNews(fallback: NewsItem[]): Promise<NewsItem[]> {
  if (!isIndianStockApiConfigured()) return fallback;
  if (newsCache && newsCache.expiresAt > Date.now()) return newsCache.data;

  try {
    const articles = await fetchMarketNews();
    const mapped: NewsItem[] = articles.slice(0, 30).map((article, i) => ({
      id: `live-${i}`,
      headline: article.title,
      summary: article.summary,
      source: article.source,
      sentiment: 'neutral',
      publishedAt: article.pub_date,
    }));
    newsCache = { data: mapped, expiresAt: Date.now() + LIVE_TTL_MS };
    return mapped;
  } catch {
    return fallback;
  }
}
