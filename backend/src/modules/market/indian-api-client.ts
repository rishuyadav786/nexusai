import { env } from '../../config/env.js';

/**
 * Thin client for stock.indianapi.in. Real market data — swaps in for
 * demo-data.ts / news-data.ts when INDIAN_STOCK_API_KEY is set in .env.
 * Falls back to demo data automatically when unset or when a call fails.
 */

const CACHE_TTL_MS = 3 * 60 * 1000;
const cache = new Map<string, { data: unknown; expiresAt: number }>();

export function isIndianStockApiConfigured(): boolean {
  return Boolean(env.indianStockApi.apiKey);
}

async function fetchIndianApi<T>(path: string): Promise<T> {
  const cached = cache.get(path);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data as T;
  }

  const res = await fetch(`${env.indianStockApi.baseUrl}${path}`, {
    headers: { 'x-api-key': env.indianStockApi.apiKey ?? '' },
  });
  if (!res.ok) {
    throw new Error(`Indian Stock API ${path} responded ${res.status}`);
  }
  const data = (await res.json()) as T;
  cache.set(path, { data, expiresAt: Date.now() + CACHE_TTL_MS });
  return data;
}

export interface IndianApiMetric {
  key?: string;
  displayName?: string;
  value?: string | number | null;
}

export interface IndianApiStockDetails {
  companyName?: string;
  industry?: string;
  currentPrice?: { BSE?: string; NSE?: string };
  percentChange?: string;
  yearHigh?: string;
  yearLow?: string;
  companyProfile?: {
    exchangeCodeNse?: string;
    exchangeCodeBse?: string;
  };
  stockDetailsReusableData?: {
    price?: string;
    percentChange?: string;
    marketCap?: string;
    pPerEBasicExcludingExtraordinaryItemsTTM?: string;
    currentDividendYieldCommonStockPrimaryIssueLTM?: string;
    totalDebtPerTotalEquityMostRecentQuarter?: string;
  };
  stockTechnicalData?: Array<{ days?: number; nsePrice?: string; bsePrice?: string }>;
  keyMetrics?: {
    valuation?: IndianApiMetric[];
    mgmtEffectiveness?: IndianApiMetric[];
    persharedata?: IndianApiMetric[];
    growth?: IndianApiMetric[];
  };
}

export function fetchStockDetails(companyName: string): Promise<IndianApiStockDetails> {
  return fetchIndianApi<IndianApiStockDetails>(`/stock?name=${encodeURIComponent(companyName)}`);
}

/** Like fetchStockDetails, but returns undefined instead of throwing — for free-text search input, a miss is normal. */
export async function fetchStockDetailsSafe(companyName: string): Promise<IndianApiStockDetails | undefined> {
  try {
    const details = await fetchStockDetails(companyName);
    if (!details || typeof details.companyName !== 'string') return undefined;
    return details;
  } catch {
    return undefined;
  }
}

export interface IndianApiNewsItem {
  title: string;
  summary: string;
  url: string;
  pub_date: string;
  source: string;
}

export function fetchMarketNews(): Promise<IndianApiNewsItem[]> {
  return fetchIndianApi<IndianApiNewsItem[]>('/news');
}

/** Tolerant lookup — indianapi.in's own `key` values occasionally carry a stray trailing character. */
export function findMetric(items: IndianApiMetric[] | undefined, targetKey: string): number | undefined {
  if (!items) return undefined;
  const clean = (s: string) => s.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  const target = clean(targetKey);
  const entry = items.find((item) => item.key && clean(item.key) === target);
  const num = Number(entry?.value);
  return Number.isFinite(num) ? num : undefined;
}
