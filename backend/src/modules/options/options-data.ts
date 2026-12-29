/**
 * Illustrative options chain generator. There is no licensed derivatives data
 * feed behind this app — strikes/premiums/greeks are computed with a
 * simplified Black-Scholes model over the sample equity data, purely for
 * product development. Never present this as a real exchange options chain.
 */
import { Candle, StockRecord } from '../market/demo-data.js';

const RISK_FREE_RATE = 0.07;
const DAYS_TO_EXPIRY = 30;

function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;
  const absX = Math.abs(x);
  const t = 1 / (1 + p * absX);
  const y = 1 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-absX * absX);
  return sign * y;
}

function normalCdf(x: number): number {
  return 0.5 * (1 + erf(x / Math.SQRT2));
}

function realizedVolatility(candles: Candle[]): number {
  const returns: number[] = [];
  for (let i = 1; i < candles.length; i++) {
    returns.push(Math.log(candles[i]!.close / candles[i - 1]!.close));
  }
  if (returns.length < 2) return 0.3;
  const mean = returns.reduce((s, r) => s + r, 0) / returns.length;
  const variance = returns.reduce((s, r) => s + (r - mean) ** 2, 0) / (returns.length - 1);
  const dailyVol = Math.sqrt(variance);
  return Math.min(1.2, Math.max(0.12, dailyVol * Math.sqrt(252)));
}

function blackScholes(spot: number, strike: number, t: number, sigma: number) {
  const d1 = (Math.log(spot / strike) + (RISK_FREE_RATE + (sigma * sigma) / 2) * t) / (sigma * Math.sqrt(t));
  const d2 = d1 - sigma * Math.sqrt(t);
  const discount = Math.exp(-RISK_FREE_RATE * t);

  const callPremium = spot * normalCdf(d1) - strike * discount * normalCdf(d2);
  const putPremium = strike * discount * normalCdf(-d2) - spot * normalCdf(-d1);

  return {
    call: { premium: Math.max(0.05, callPremium), delta: normalCdf(d1) },
    put: { premium: Math.max(0.05, putPremium), delta: normalCdf(d1) - 1 },
  };
}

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

export function buildOptionsChain(stock: StockRecord, candles: Candle[]): OptionsChain {
  const sigma = realizedVolatility(candles);
  const t = DAYS_TO_EXPIRY / 365;
  const rand = seededRandom(stock.symbol + '-options');
  const spot = stock.price;
  const strikeStep = Math.max(1, Math.round((spot * 0.025) / 5) * 5);

  const strikes: OptionStrikeRow[] = [];
  for (let offset = -4; offset <= 4; offset++) {
    const strike = Math.round((spot + offset * strikeStep) / strikeStep) * strikeStep;
    if (strike <= 0) continue;
    const { call, put } = blackScholes(spot, strike, t, sigma);
    const distanceFactor = Math.max(0.15, 1 - Math.abs(offset) / 6);
    const baseOi = Math.round(50_000 * distanceFactor * (0.6 + rand() * 0.8));

    strikes.push({
      strike,
      call: { premium: round2(call.premium), iv: round2(sigma * 100), delta: round2(call.delta), openInterest: baseOi },
      put: { premium: round2(put.premium), iv: round2(sigma * 100), delta: round2(put.delta), openInterest: Math.round(baseOi * (0.7 + rand() * 0.6)) },
    });
  }

  const expiry = new Date();
  expiry.setDate(expiry.getDate() + DAYS_TO_EXPIRY);

  return {
    symbol: stock.symbol,
    spot,
    impliedVolatility: round2(sigma * 100),
    daysToExpiry: DAYS_TO_EXPIRY,
    expiry: expiry.toISOString(),
    strikes,
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
