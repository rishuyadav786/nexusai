/**
 * Real NSE/BSE index quotes from Yahoo Finance's public chart endpoint.
 * Unofficial and undocumented — no licensed data contract backs it, and it
 * can rate-limit or change shape without notice. Used only because
 * indianapi.in exposes no index data at all. Any failure falls back to
 * MARKET_INDICES (demo) for that index rather than breaking the page.
 */
import { fetchYahooChart, type YahooChartQuote } from './yahoo-client.js';

const YAHOO_SYMBOLS: Record<string, string> = {
  NIFTY50: '^NSEI',
  SENSEX: '^BSESN',
  BANKNIFTY: '^NSEBANK',
  NIFTYIT: '^CNXIT',
  NIFTYMIDCAP: 'NIFTY_MIDCAP_100.NS',
  INDIAVIX: '^INDIAVIX',
};

export interface YahooIndexQuote {
  price: number;
  changePct: number;
  change: number;
  spark: number[];
}

export function fetchIndexQuote(ourSymbol: string): Promise<YahooChartQuote> {
  const yahooSymbol = YAHOO_SYMBOLS[ourSymbol];
  if (!yahooSymbol) return Promise.reject(new Error(`No Yahoo mapping for ${ourSymbol}`));
  return fetchYahooChart(yahooSymbol);
}
