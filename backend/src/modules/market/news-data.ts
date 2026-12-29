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

export const NEWS_ITEMS: NewsItem[] = [
  { id: 'n1', headline: 'RBI holds repo rate steady, signals watchful stance on inflation', summary: 'The Reserve Bank of India kept the repo rate unchanged for a fourth straight policy review, citing balanced growth-inflation dynamics.', source: 'Economic Times', sentiment: 'neutral', publishedAt: '2026-12-03T08:10:00+05:30' },
  { id: 'n2', headline: 'Tata Motors surges after strong EV volume guidance', summary: 'Shares rallied after management raised FY27 EV volume guidance and reported narrowing losses in the passenger EV segment.', source: 'Moneycontrol', symbol: 'TATAMOTORS', sentiment: 'positive', publishedAt: '2026-12-03T07:42:00+05:30' },
  { id: 'n3', headline: 'Infosys wins multi-year cloud transformation deal in Europe', summary: 'The deal, reported to be worth over $400M, adds to the large-deal momentum flagged in the September quarter results.', source: 'LiveMint', symbol: 'INFY', sentiment: 'positive', publishedAt: '2026-12-02T19:05:00+05:30' },
  { id: 'n4', headline: 'HUL flags near-term rural demand softness', summary: 'Management commentary pointed to muted rural volume growth, weighing on near-term FMCG sector sentiment.', source: 'Business Standard', symbol: 'HINDUNILVR', sentiment: 'negative', publishedAt: '2026-12-02T16:30:00+05:30' },
  { id: 'n5', headline: 'FIIs turn net buyers in Indian equities for second straight session', summary: 'Foreign institutional investors bought a net ₹2,140 crore of Indian equities, reversing a three-week selling streak.', source: 'CNBC-TV18', sentiment: 'positive', publishedAt: '2026-12-02T18:00:00+05:30' },
  { id: 'n6', headline: 'Bajaj Finance asset quality concerns weigh on NBFC stocks', summary: 'A rise in unsecured-loan delinquencies prompted a broker downgrade, pulling the stock and peers lower.', source: 'Moneycontrol', symbol: 'BAJFINANCE', sentiment: 'negative', publishedAt: '2026-12-02T14:20:00+05:30' },
  { id: 'n7', headline: 'Adani Enterprises advances on new green-hydrogen capex plan', summary: 'The company outlined an expanded multi-year capex plan for green hydrogen and airports, cheering investors.', source: 'Economic Times', symbol: 'ADANIENT', sentiment: 'positive', publishedAt: '2026-12-01T17:10:00+05:30' },
  { id: 'n8', headline: 'TCS reiterates full-year margin guidance amid deal ramp-up', summary: 'Management said margin guidance stays intact even as new large deals ramp up through the quarter.', source: 'LiveMint', symbol: 'TCS', sentiment: 'neutral', publishedAt: '2026-12-01T12:45:00+05:30' },
];

export function newsForSymbol(symbol: string): NewsItem[] {
  return NEWS_ITEMS.filter((n) => n.symbol?.toUpperCase() === symbol.toUpperCase());
}
