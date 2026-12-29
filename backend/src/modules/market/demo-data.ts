/**
 * Hand-authored sample NSE/BSE market universe. All figures are static demo
 * data for product development — never present this as live market data.
 * Phase with a licensed data provider replaces this module without changing
 * its exported shape, so callers don't need to change.
 */

export interface Candle {
  time: string; // ISO date, daily
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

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
  quarterlyRevenueCr: number[]; // last 6 quarters
  quarterlyProfitCr: number[]; // last 6 quarters
}

export const STOCK_UNIVERSE: StockRecord[] = [
  { symbol: 'RELIANCE', name: 'Reliance Industries', sector: 'Energy', price: 1382.5, changePct: 1.04, volume: 24680000, spark: [1360,1365,1370,1368,1374,1378,1376,1380,1381,1382,1382.5,1382.5], marketCapCr: 1868000, pe: 24.1, pb: 2.3, eps: 57.4, roe: 9.8, roce: 11.2, debtToEquity: 0.38, revenueGrowthPct: 7.2, profitGrowthPct: 5.4, dividendYieldPct: 0.4, rsi: 58, trend: 'up', quarterlyRevenueCr: [231000,228500,235200,241800,238900,247300], quarterlyProfitCr: [16200,15800,16900,17400,17100,18000] },
  { symbol: 'TCS', name: 'Tata Consultancy Services', sector: 'IT', price: 4128.9, changePct: 0.62, volume: 3120000, spark: [4050,4060,4075,4068,4082,4095,4088,4100,4110,4118,4124,4129], marketCapCr: 1495000, pe: 29.8, pb: 13.1, eps: 138.6, roe: 44.2, roce: 58.6, debtToEquity: 0.02, revenueGrowthPct: 8.1, profitGrowthPct: 6.9, dividendYieldPct: 1.6, rsi: 54, trend: 'up', quarterlyRevenueCr: [60900,61700,62800,63500,64200,65100], quarterlyProfitCr: [11300,11500,11900,12000,12200,12450] },
  { symbol: 'INFY', name: 'Infosys Ltd', sector: 'IT', price: 1896.4, changePct: 3.39, volume: 9870000, spark: [1824,1830,1842,1838,1855,1868,1860,1872,1880,1888,1892,1896], marketCapCr: 787000, pe: 27.4, pb: 8.9, eps: 69.2, roe: 32.1, roce: 41.5, debtToEquity: 0.09, revenueGrowthPct: 6.4, profitGrowthPct: 9.1, dividendYieldPct: 2.1, rsi: 71, trend: 'up', quarterlyRevenueCr: [38300,38900,39600,40100,40700,41600], quarterlyProfitCr: [6100,6250,6400,6500,6700,6980] },
  { symbol: 'HDFCBANK', name: 'HDFC Bank', sector: 'Banking', price: 1736.2, changePct: -0.46, volume: 19920000, spark: [1748,1746,1744,1742,1740,1738,1739,1737,1736,1735,1736,1736], marketCapCr: 1322000, pe: 20.6, pb: 2.9, eps: 84.3, roe: 16.4, roce: 12.8, debtToEquity: 0.85, revenueGrowthPct: 11.3, profitGrowthPct: 8.7, dividendYieldPct: 1.1, rsi: 47, trend: 'down', quarterlyRevenueCr: [70200,71500,73100,74400,75900,77200], quarterlyProfitCr: [16200,16500,16900,17100,17400,17650] },
  { symbol: 'ICICIBANK', name: 'ICICI Bank', sector: 'Banking', price: 1284.8, changePct: 0.75, volume: 17040000, spark: [1270,1272,1274,1273,1276,1278,1277,1280,1282,1283,1284,1285], marketCapCr: 906000, pe: 19.2, pb: 3.1, eps: 66.9, roe: 17.9, roce: 13.6, debtToEquity: 0.79, revenueGrowthPct: 12.1, profitGrowthPct: 10.4, dividendYieldPct: 0.8, rsi: 56, trend: 'up', quarterlyRevenueCr: [40100,41200,42300,43100,44200,45400], quarterlyProfitCr: [10900,11200,11600,11900,12300,12700] },
  { symbol: 'SBIN', name: 'State Bank of India', sector: 'Banking', price: 824.3, changePct: 0.78, volume: 22310000, spark: [814,815,817,816,818,820,819,821,822,823,824,824], marketCapCr: 735000, pe: 11.4, pb: 1.6, eps: 72.3, roe: 15.1, roce: 10.9, debtToEquity: 1.12, revenueGrowthPct: 10.6, profitGrowthPct: 14.2, dividendYieldPct: 1.7, rsi: 60, trend: 'up', quarterlyRevenueCr: [118000,120500,123800,126900,129600,133200], quarterlyProfitCr: [16700,17100,17800,18300,18900,19600] },
  { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd', sector: 'Auto', price: 1024.6, changePct: 4.95, volume: 18240000, spark: [965,972,980,975,990,1002,998,1010,1016,1021,1018,1025], marketCapCr: 376000, pe: 15.8, pb: 4.2, eps: 64.9, roe: 28.4, roce: 19.6, debtToEquity: 0.61, revenueGrowthPct: 9.3, profitGrowthPct: 21.6, dividendYieldPct: 0.3, rsi: 76, trend: 'up', quarterlyRevenueCr: [104300,106800,109900,112400,116100,121300], quarterlyProfitCr: [3200,3400,3650,3800,4100,4600] },
  { symbol: 'ADANIENT', name: 'Adani Enterprises', sector: 'Diversified', price: 3182.2, changePct: 3.97, volume: 4120000, spark: [3040,3055,3062,3048,3080,3105,3098,3120,3140,3155,3168,3182], marketCapCr: 367000, pe: 68.4, pb: 7.8, eps: 46.5, roe: 11.9, roce: 9.4, debtToEquity: 1.48, revenueGrowthPct: 14.8, profitGrowthPct: 18.9, dividendYieldPct: 0.1, rsi: 74, trend: 'up', quarterlyRevenueCr: [25600,26800,28100,29400,31200,33600], quarterlyProfitCr: [820,900,980,1050,1180,1340] },
  { symbol: 'SUNPHARMA', name: 'Sun Pharma', sector: 'Pharma', price: 1842.9, changePct: 2.56, volume: 3410000, spark: [1788,1795,1802,1798,1810,1818,1814,1824,1830,1836,1840,1843], marketCapCr: 442000, pe: 32.6, pb: 6.4, eps: 56.5, roe: 19.8, roce: 22.1, debtToEquity: 0.07, revenueGrowthPct: 8.9, profitGrowthPct: 11.3, dividendYieldPct: 0.7, rsi: 64, trend: 'up', quarterlyRevenueCr: [13200,13500,13900,14200,14600,15100], quarterlyProfitCr: [2700,2800,2950,3050,3200,3380] },
  { symbol: 'HINDUNILVR', name: 'Hindustan Unilever', sector: 'FMCG', price: 2298.1, changePct: -3.55, volume: 2140000, spark: [2392,2385,2370,2378,2355,2340,2348,2330,2318,2305,2300,2298], marketCapCr: 540000, pe: 52.3, pb: 10.9, eps: 43.9, roe: 20.9, roce: 27.4, debtToEquity: 0.02, revenueGrowthPct: 3.8, profitGrowthPct: 2.1, dividendYieldPct: 1.5, rsi: 31, trend: 'down', quarterlyRevenueCr: [15600,15500,15700,15400,15300,15200], quarterlyProfitCr: [2600,2580,2610,2550,2520,2490] },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance', sector: 'NBFC', price: 6812.4, changePct: -2.83, volume: 1320000, spark: [7020,7005,6980,6990,6950,6920,6935,6900,6880,6850,6830,6812], marketCapCr: 421000, pe: 28.9, pb: 5.6, eps: 235.7, roe: 21.3, roce: 14.9, debtToEquity: 3.21, revenueGrowthPct: 15.6, profitGrowthPct: 12.8, dividendYieldPct: 0.5, rsi: 36, trend: 'down', quarterlyRevenueCr: [16200,16800,17500,18100,18700,19200], quarterlyProfitCr: [3800,3950,4100,4250,4380,4500] },
  { symbol: 'ASIANPAINT', name: 'Asian Paints', sector: 'Consumer', price: 2714.0, changePct: -2.12, volume: 1780000, spark: [2780,2772,2760,2765,2750,2740,2745,2730,2722,2718,2715,2714], marketCapCr: 260000, pe: 47.1, pb: 11.8, eps: 57.6, roe: 25.6, roce: 32.9, debtToEquity: 0.1, revenueGrowthPct: 2.9, profitGrowthPct: -1.4, dividendYieldPct: 1.3, rsi: 39, trend: 'down', quarterlyRevenueCr: [8700,8600,8750,8500,8400,8350], quarterlyProfitCr: [1180,1150,1200,1120,1080,1050] },
  { symbol: 'TITAN', name: 'Titan Company', sector: 'Consumer', price: 3326.7, changePct: -1.84, volume: 980000, spark: [3396,3388,3375,3380,3360,3350,3355,3340,3332,3328,3327,3327], marketCapCr: 295000, pe: 68.9, pb: 21.4, eps: 48.3, roe: 32.8, roce: 25.7, debtToEquity: 0.58, revenueGrowthPct: 16.2, profitGrowthPct: 13.1, dividendYieldPct: 0.3, rsi: 42, trend: 'down', quarterlyRevenueCr: [12100,12600,13200,13700,14300,15000], quarterlyProfitCr: [900,950,1020,1080,1150,1220] },
  { symbol: 'ITC', name: 'ITC Ltd', sector: 'FMCG', price: 468.3, changePct: 0.52, volume: 14230000, spark: [462,463,464,463.5,465,466,465.5,467,467.5,468,468.2,468.3], marketCapCr: 584000, pe: 23.4, pb: 6.8, eps: 20.0, roe: 29.1, roce: 37.2, debtToEquity: 0.0, revenueGrowthPct: 6.1, profitGrowthPct: 7.8, dividendYieldPct: 3.2, rsi: 53, trend: 'up', quarterlyRevenueCr: [17200,17500,17900,18200,18600,19000], quarterlyProfitCr: [4900,5000,5150,5280,5420,5580] },
  { symbol: 'LT', name: 'Larsen & Toubro', sector: 'Infrastructure', price: 3612.9, changePct: 1.38, volume: 2360000, spark: [3540,3552,3561,3555,3570,3585,3578,3592,3601,3608,3611,3613], marketCapCr: 496000, pe: 31.2, pb: 4.9, eps: 115.8, roe: 15.8, roce: 13.4, debtToEquity: 1.02, revenueGrowthPct: 13.4, profitGrowthPct: 11.9, dividendYieldPct: 0.9, rsi: 62, trend: 'up', quarterlyRevenueCr: [54300,55800,57400,58900,60700,62800], quarterlyProfitCr: [3300,3420,3560,3680,3820,3980] },
  { symbol: 'WIPRO', name: 'Wipro Ltd', sector: 'IT', price: 276.4, changePct: -0.68, volume: 8120000, spark: [280,279.5,279,278.8,278,277.5,277.8,277,276.8,276.6,276.5,276.4], marketCapCr: 144000, pe: 21.6, pb: 3.4, eps: 12.8, roe: 16.2, roce: 20.8, debtToEquity: 0.11, revenueGrowthPct: 3.2, profitGrowthPct: 1.8, dividendYieldPct: 0.6, rsi: 44, trend: 'down', quarterlyRevenueCr: [22300,22400,22600,22500,22650,22700], quarterlyProfitCr: [2900,2920,2950,2930,2960,2980] },
  { symbol: 'MARUTI', name: 'Maruti Suzuki', sector: 'Auto', price: 11842.0, changePct: 0.94, volume: 540000, spark: [11620,11650,11690,11670,11720,11760,11740,11780,11810,11825,11838,11842], marketCapCr: 372000, pe: 26.9, pb: 4.1, eps: 440.2, roe: 15.9, roce: 19.3, debtToEquity: 0.0, revenueGrowthPct: 9.8, profitGrowthPct: 15.2, dividendYieldPct: 1.0, rsi: 57, trend: 'up', quarterlyRevenueCr: [36200,37100,38200,39100,40300,41800], quarterlyProfitCr: [3100,3250,3420,3580,3780,4020] },
  { symbol: 'NTPC', name: 'NTPC Ltd', sector: 'Power', price: 342.6, changePct: -0.29, volume: 11430000, spark: [346,345.5,345,344.8,344,343.5,343.8,343,342.8,342.7,342.6,342.6], marketCapCr: 332000, pe: 15.1, pb: 1.9, eps: 22.7, roe: 13.4, roce: 10.1, debtToEquity: 1.68, revenueGrowthPct: 7.6, profitGrowthPct: 6.2, dividendYieldPct: 2.4, rsi: 48, trend: 'flat', quarterlyRevenueCr: [45200,45800,46500,47100,47800,48600], quarterlyProfitCr: [4200,4280,4350,4420,4500,4590] },
];

function seededRandom(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

const candleCache = new Map<string, Candle[]>();

/** Deterministic daily OHLC history, generated once and cached per symbol. */
export function getCandles(symbol: string, bars = 90): Candle[] {
  const cached = candleCache.get(symbol);
  if (cached) return cached;

  const stock = STOCK_UNIVERSE.find((s) => s.symbol === symbol);
  const basePrice = stock?.price ?? 1000;
  const rand = seededRandom(symbol);

  const candles: Candle[] = [];
  let price = basePrice * (0.82 + rand() * 0.1);
  const now = new Date('2026-12-03T00:00:00Z');

  for (let i = bars - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setUTCDate(date.getUTCDate() - i);

    const drift = (rand() - 0.47) * 0.018;
    const open = price;
    price = Math.max(price * (1 + drift), 1);
    const close = price;
    const high = Math.max(open, close) * (1 + rand() * 0.008);
    const low = Math.min(open, close) * (1 - rand() * 0.008);
    const volume = Math.round((stock?.volume ?? 1000000) * (0.5 + rand()));

    candles.push({
      time: date.toISOString().slice(0, 10),
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume,
    });
  }

  // Anchor the final close to the stock's current quoted price for consistency.
  if (stock && candles.length > 0) {
    const last = candles[candles.length - 1]!;
    const adjust = stock.price / last.close;
    for (const c of candles) {
      c.open = Number((c.open * adjust).toFixed(2));
      c.high = Number((c.high * adjust).toFixed(2));
      c.low = Number((c.low * adjust).toFixed(2));
      c.close = Number((c.close * adjust).toFixed(2));
    }
  }

  candleCache.set(symbol, candles);
  return candles;
}

export const SECTORS = Array.from(new Set(STOCK_UNIVERSE.map((s) => s.sector))).sort();

export function findStock(symbol: string): StockRecord | undefined {
  return STOCK_UNIVERSE.find((s) => s.symbol.toUpperCase() === symbol.toUpperCase());
}
