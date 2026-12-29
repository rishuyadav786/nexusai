/**
 * Live NSE equity quotes from Yahoo Finance's public chart endpoint — the
 * same unofficial endpoint used for indices (see yahoo-index-client.ts).
 * Standard NSE main-board tickers map directly to "<symbol>.NS". Requires no
 * API key, unlike stock.indianapi.in, which still supplies fundamentals
 * ratios (P/E, ROE, etc.) overlaid separately in live-data.ts. Any failure
 * falls back to demo price data for that stock rather than breaking the page.
 */
import { fetchYahooChart, type YahooChartQuote } from './yahoo-client.js';

export function fetchStockQuote(symbol: string): Promise<YahooChartQuote> {
  return fetchYahooChart(`${symbol}.NS`);
}
