export interface MarketIndex {
  symbol: string;
  name: string;
  value: number;
  change: number;
  changePct: number;
  trend: 'up' | 'down' | 'flat';
  spark: number[];
}

export const MARKET_INDICES: MarketIndex[] = [
  { symbol: 'NIFTY50', name: 'NIFTY 50', value: 24812.3, change: 148.65, changePct: 0.6, trend: 'up', spark: [24550,24590,24610,24570,24640,24700,24680,24730,24760,24790,24770,24812] },
  { symbol: 'SENSEX', name: 'SENSEX', value: 81627.9, change: 412.2, changePct: 0.51, trend: 'up', spark: [81020,81110,81090,81200,81260,81180,81310,81380,81420,81500,81560,81628] },
  { symbol: 'BANKNIFTY', name: 'BANK NIFTY', value: 52944.1, change: -186.4, changePct: -0.35, trend: 'down', spark: [53320,53280,53190,53240,53110,53050,53090,52980,52920,53010,52970,52944] },
  { symbol: 'NIFTYIT', name: 'NIFTY IT', value: 42715.6, change: 531.8, changePct: 1.26, trend: 'up', spark: [41900,42020,41980,42150,42240,42180,42360,42450,42510,42600,42660,42716] },
  { symbol: 'NIFTYMIDCAP', name: 'NIFTY MIDCAP 100', value: 58210.4, change: -94.7, changePct: -0.16, trend: 'down', spark: [58400,58380,58340,58360,58290,58250,58310,58260,58230,58190,58205,58210] },
  { symbol: 'INDIAVIX', name: 'INDIA VIX', value: 13.42, change: -0.58, changePct: -4.14, trend: 'down', spark: [14.6,14.4,14.5,14.1,13.9,14.0,13.7,13.6,13.5,13.5,13.45,13.42] },
];
