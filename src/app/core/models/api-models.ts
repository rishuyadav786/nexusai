export interface StockRecord {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  changePct: number;
  volume: number;
  spark: number[];
  marketCapCr: number;
  pe: number;
  pb: number;
  eps: number;
  roe: number;
  roce: number;
  debtToEquity: number;
  revenueGrowthPct: number;
  profitGrowthPct: number;
  dividendYieldPct: number;
  rsi: number;
  trend: 'up' | 'down' | 'flat';
  quarterlyRevenueCr: number[];
  quarterlyProfitCr: number[];
}

export interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface PortfolioHoldingApi {
  id: string;
  symbol: string;
  name: string;
  sector: string;
  quantity: number;
  avgPrice: number;
  currentPrice: number;
  currentValue: number;
  investedValue: number;
  pnl: number;
  pnlPct: number;
  createdAt: string;
}

export interface WatchlistItemApi {
  id: string;
  symbol: string;
  name: string;
  price: number | null;
  changePct: number | null;
}

export interface WatchlistApi {
  id: string;
  name: string;
  createdAt: string;
  items: WatchlistItemApi[];
}

export type AlertConditionType = 'price_above' | 'price_below' | 'percent_move';
export type AlertStatus = 'active' | 'triggered' | 'disabled';

export interface AlertApi {
  id: string;
  symbol: string;
  name: string;
  currentPrice: number | null;
  conditionType: AlertConditionType;
  threshold: number;
  status: AlertStatus;
  createdAt: string;
}

export interface ScreenerFilters {
  sector?: string;
  minPrice?: number;
  maxPrice?: number;
  minPe?: number;
  maxPe?: number;
  minRoe?: number;
  minChangePct?: number;
  maxChangePct?: number;
  trend?: 'up' | 'down' | 'flat';
}

export interface SavedScreener {
  id: string;
  name: string;
  filters: ScreenerFilters;
  createdAt: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatResult {
  reply: string;
  toolsUsed: string[];
}

export interface StockAnalysisReport {
  symbol: string;
  signal: 'BUY' | 'SELL' | 'HOLD' | 'WAIT';
  confidence: number;
  technicalScore: number;
  fundamentalScore: number;
  sentimentScore: number;
  riskScore: number;
  bullishFactors: string[];
  bearishFactors: string[];
  supportLevels: number[];
  resistanceLevels: number[];
  invalidationConditions: string[];
  summary: string;
  dataSufficiency: 'sufficient' | 'limited';
}

export interface StrategyTrade {
  entryDate: string;
  entryPrice: number;
  exitDate: string;
  exitPrice: number;
  pnlPct: number;
}

export interface StrategyBacktestResult {
  symbol: string;
  fastPeriod: number;
  slowPeriod: number;
  initialCapital: number;
  finalEquity: number;
  totalReturnPct: number;
  maxDrawdownPct: number;
  numTrades: number;
  winRate: number;
  trades: StrategyTrade[];
  equityCurve: { time: string; equity: number }[];
}

export interface OptionLeg {
  premium: number;
  iv: number;
  delta: number;
  openInterest: number;
}

export interface OptionStrikeRow {
  strike: number;
  call: OptionLeg;
  put: OptionLeg;
}

export interface OptionsChain {
  symbol: string;
  spot: number;
  impliedVolatility: number;
  daysToExpiry: number;
  expiry: string;
  strikes: OptionStrikeRow[];
}
