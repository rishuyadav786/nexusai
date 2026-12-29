export type Trend = 'up' | 'down' | 'flat';

export interface MarketStatus {
  liveMarketData: boolean;
}

export interface StockSearchResult {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  changePct: number;
  source: 'covered' | 'live';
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

export interface MarketIndex {
  symbol: string;
  name: string;
  value: number;
  change: number;
  changePct: number;
  trend: Trend;
  spark: number[];
}

export interface StockQuote {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  changePct: number;
  volume: number;
  spark: number[];
}

export type AiSignal = 'BUY' | 'SELL' | 'HOLD' | 'WAIT';

export interface AiSignalSummary {
  symbol: string;
  name: string;
  signal: AiSignal;
  confidence: number;
  technicalScore: number;
  fundamentalScore: number;
  sentimentScore: number;
  riskScore: number;
  asOf: string;
}

export type NewsSentiment = 'positive' | 'negative' | 'neutral';

export interface NewsItem {
  id: string;
  headline: string;
  summary: string;
  source: string;
  symbol?: string;
  sentiment: NewsSentiment;
  publishedAt: string;
}

export interface WatchlistItem {
  symbol: string;
  name: string;
  price: number;
  changePct: number;
  signal: AiSignal;
}

export interface PortfolioHolding {
  symbol: string;
  name: string;
  quantity: number;
  avgPrice: number;
  currentPrice: number;
  sector: string;
}

export interface AllocationSlice {
  label: string;
  value: number;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}
