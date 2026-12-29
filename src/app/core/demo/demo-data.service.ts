import { Injectable } from '@angular/core';
import {
  AiSignalSummary,
  AllocationSlice,
  MarketIndex,
  NewsItem,
  PortfolioHolding,
  StockQuote,
  WatchlistItem,
} from '../models/models';

/**
 * All data here is static, hand-authored sample data for UI development.
 * It is intentionally NOT randomised (random values would also mismatch
 * between server-render and browser hydration). Every surface that reads
 * from this service must show a visible "Demo data" indicator — see
 * shared/ui/demo-badge. Phase 2 replaces this with a real provider.
 */
@Injectable({ providedIn: 'root' })
export class DemoDataService {
  readonly indices: MarketIndex[] = [
    { symbol: 'NIFTY50', name: 'NIFTY 50', value: 24812.3, change: 148.65, changePct: 0.6, trend: 'up', spark: [24550,24590,24610,24570,24640,24700,24680,24730,24760,24790,24770,24812] },
    { symbol: 'SENSEX', name: 'SENSEX', value: 81627.9, change: 412.2, changePct: 0.51, trend: 'up', spark: [81020,81110,81090,81200,81260,81180,81310,81380,81420,81500,81560,81628] },
    { symbol: 'BANKNIFTY', name: 'BANK NIFTY', value: 52944.1, change: -186.4, changePct: -0.35, trend: 'down', spark: [53320,53280,53190,53240,53110,53050,53090,52980,52920,53010,52970,52944] },
    { symbol: 'NIFTYIT', name: 'NIFTY IT', value: 42715.6, change: 531.8, changePct: 1.26, trend: 'up', spark: [41900,42020,41980,42150,42240,42180,42360,42450,42510,42600,42660,42716] },
    { symbol: 'NIFTYMIDCAP', name: 'NIFTY MIDCAP 100', value: 58210.4, change: -94.7, changePct: -0.16, trend: 'down', spark: [58400,58380,58340,58360,58290,58250,58310,58260,58230,58190,58205,58210] },
    { symbol: 'INDIAVIX', name: 'INDIA VIX', value: 13.42, change: -0.58, changePct: -4.14, trend: 'down', spark: [14.6,14.4,14.5,14.1,13.9,14.0,13.7,13.6,13.5,13.5,13.45,13.42] },
  ];

  readonly topGainers: StockQuote[] = [
    { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd', sector: 'Auto', price: 1024.6, change: 48.3, changePct: 4.95, volume: 18_240_000, spark: [965,972,980,975,990,1002,998,1010,1016,1021,1018,1025] },
    { symbol: 'ADANIENT', name: 'Adani Enterprises', sector: 'Diversified', price: 3182.2, change: 121.4, changePct: 3.97, volume: 4_120_000, spark: [3040,3055,3062,3048,3080,3105,3098,3120,3140,3155,3168,3182] },
    { symbol: 'INFY', name: 'Infosys Ltd', sector: 'IT', price: 1896.4, change: 62.1, changePct: 3.39, volume: 9_870_000, spark: [1824,1830,1842,1838,1855,1868,1860,1872,1880,1888,1892,1896] },
    { symbol: 'SUNPHARMA', name: 'Sun Pharma', sector: 'Pharma', price: 1842.9, change: 46.0, changePct: 2.56, volume: 3_410_000, spark: [1788,1795,1802,1798,1810,1818,1814,1824,1830,1836,1840,1843] },
  ];

  readonly topLosers: StockQuote[] = [
    { symbol: 'HINDUNILVR', name: 'Hindustan Unilever', sector: 'FMCG', price: 2298.1, change: -84.5, changePct: -3.55, volume: 2_140_000, spark: [2392,2385,2370,2378,2355,2340,2348,2330,2318,2305,2300,2298] },
    { symbol: 'BAJFINANCE', name: 'Bajaj Finance', sector: 'NBFC', price: 6812.4, change: -198.3, changePct: -2.83, volume: 1_320_000, spark: [7020,7005,6980,6990,6950,6920,6935,6900,6880,6850,6830,6812] },
    { symbol: 'ASIANPAINT', name: 'Asian Paints', sector: 'Consumer', price: 2714.0, change: -58.9, changePct: -2.12, volume: 1_780_000, spark: [2780,2772,2760,2765,2750,2740,2745,2730,2722,2718,2715,2714] },
    { symbol: 'TITAN', name: 'Titan Company', sector: 'Consumer', price: 3326.7, change: -62.4, changePct: -1.84, volume: 980_000, spark: [3396,3388,3375,3380,3360,3350,3355,3340,3332,3328,3327,3327] },
  ];

  readonly mostActive: StockQuote[] = [
    { symbol: 'RELIANCE', name: 'Reliance Industries', sector: 'Energy', price: 1382.5, change: 14.2, changePct: 1.04, volume: 24_680_000, spark: [1360,1365,1370,1368,1374,1378,1376,1380,1381,1382,1382.5,1382.5] },
    { symbol: 'HDFCBANK', name: 'HDFC Bank', sector: 'Banking', price: 1736.2, change: -8.1, changePct: -0.46, volume: 19_920_000, spark: [1748,1746,1744,1742,1740,1738,1739,1737,1736,1735,1736,1736] },
    { symbol: 'ICICIBANK', name: 'ICICI Bank', sector: 'Banking', price: 1284.8, change: 9.6, changePct: 0.75, volume: 17_040_000, spark: [1270,1272,1274,1273,1276,1278,1277,1280,1282,1283,1284,1285] },
    { symbol: 'SBIN', name: 'State Bank of India', sector: 'Banking', price: 824.3, change: 6.4, changePct: 0.78, volume: 22_310_000, spark: [814,815,817,816,818,820,819,821,822,823,824,824] },
  ];

  readonly aiSignals: AiSignalSummary[] = [
    { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd', signal: 'BUY', confidence: 74, technicalScore: 81, fundamentalScore: 68, sentimentScore: 72, riskScore: 54, asOf: '2026-12-03T09:15:00+05:30' },
    { symbol: 'INFY', name: 'Infosys Ltd', signal: 'BUY', confidence: 68, technicalScore: 73, fundamentalScore: 77, sentimentScore: 61, riskScore: 38, asOf: '2026-12-03T09:15:00+05:30' },
    { symbol: 'HINDUNILVR', name: 'Hindustan Unilever', signal: 'SELL', confidence: 61, technicalScore: 34, fundamentalScore: 58, sentimentScore: 44, riskScore: 47, asOf: '2026-12-03T09:15:00+05:30' },
    { symbol: 'RELIANCE', name: 'Reliance Industries', signal: 'HOLD', confidence: 55, technicalScore: 56, fundamentalScore: 71, sentimentScore: 52, riskScore: 41, asOf: '2026-12-03T09:15:00+05:30' },
  ];

  readonly watchlist: WatchlistItem[] = [
    { symbol: 'RELIANCE', name: 'Reliance Industries', price: 1382.5, changePct: 1.04, signal: 'HOLD' },
    { symbol: 'TCS', name: 'Tata Consultancy Services', price: 4128.9, changePct: 0.62, signal: 'BUY' },
    { symbol: 'INFY', name: 'Infosys Ltd', price: 1896.4, changePct: 3.39, signal: 'BUY' },
    { symbol: 'HDFCBANK', name: 'HDFC Bank', price: 1736.2, changePct: -0.46, signal: 'HOLD' },
    { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd', price: 1024.6, changePct: 4.95, signal: 'BUY' },
    { symbol: 'HINDUNILVR', name: 'Hindustan Unilever', price: 2298.1, changePct: -3.55, signal: 'SELL' },
  ];

  readonly portfolioHoldings: PortfolioHolding[] = [
    { symbol: 'RELIANCE', name: 'Reliance Industries', quantity: 40, avgPrice: 1265.0, currentPrice: 1382.5, sector: 'Energy' },
    { symbol: 'TCS', name: 'Tata Consultancy Services', quantity: 18, avgPrice: 3840.0, currentPrice: 4128.9, sector: 'IT' },
    { symbol: 'HDFCBANK', name: 'HDFC Bank', quantity: 60, avgPrice: 1610.0, currentPrice: 1736.2, sector: 'Banking' },
    { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd', quantity: 25, avgPrice: 890.0, currentPrice: 1024.6, sector: 'Auto' },
    { symbol: 'SUNPHARMA', name: 'Sun Pharma', quantity: 22, avgPrice: 1690.0, currentPrice: 1842.9, sector: 'Pharma' },
  ];

  readonly portfolioAllocation: AllocationSlice[] = [
    { label: 'Equity', value: 68 },
    { label: 'Gold', value: 14 },
    { label: 'Crypto', value: 8 },
    { label: 'Cash', value: 10 },
  ];

  readonly news: NewsItem[] = [
    {
      id: 'n1',
      headline: 'RBI holds repo rate steady, signals watchful stance on inflation',
      summary: 'The Reserve Bank of India kept the repo rate unchanged for a fourth straight policy review, citing balanced growth-inflation dynamics.',
      source: 'Economic Times',
      sentiment: 'neutral',
      publishedAt: '2026-12-03T08:10:00+05:30',
    },
    {
      id: 'n2',
      headline: 'Tata Motors surges after strong EV volume guidance',
      summary: 'Shares rallied after management raised FY27 EV volume guidance and reported narrowing losses in the passenger EV segment.',
      source: 'Moneycontrol',
      symbol: 'TATAMOTORS',
      sentiment: 'positive',
      publishedAt: '2026-12-03T07:42:00+05:30',
    },
    {
      id: 'n3',
      headline: 'Infosys wins multi-year cloud transformation deal in Europe',
      summary: 'The deal, reported to be worth over $400M, adds to the large-deal momentum flagged in the September quarter results.',
      source: 'LiveMint',
      symbol: 'INFY',
      sentiment: 'positive',
      publishedAt: '2026-12-02T19:05:00+05:30',
    },
    {
      id: 'n4',
      headline: 'HUL flags near-term rural demand softness',
      summary: 'Management commentary pointed to muted rural volume growth, weighing on near-term FMCG sector sentiment.',
      source: 'Business Standard',
      symbol: 'HINDUNILVR',
      sentiment: 'negative',
      publishedAt: '2026-12-02T16:30:00+05:30',
    },
    {
      id: 'n5',
      headline: 'FIIs turn net buyers in Indian equities for second straight session',
      summary: 'Foreign institutional investors bought a net ₹2,140 crore of Indian equities, reversing a three-week selling streak.',
      source: 'CNBC-TV18',
      sentiment: 'positive',
      publishedAt: '2026-12-02T18:00:00+05:30',
    },
  ];

  readonly aiMarketSummary =
    'NIFTY 50 and SENSEX extended gains for a second session, led by IT and auto stocks, while FMCG lagged on soft rural-demand commentary. ' +
    'Breadth stayed positive with advances outnumbering declines roughly 2:1. India VIX eased further, suggesting lower near-term hedging demand. ' +
    'This is a template summary for layout purposes — Phase 3 connects this card to the real news, breadth, and sentiment pipeline.';
}
