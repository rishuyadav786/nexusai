import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon, IconName } from '../../shared/ui/icon/icon';
import { Badge } from '../../shared/ui/badge/badge';

interface Feature {
  icon: IconName;
  title: string;
  description: string;
}

interface PricingTier {
  name: string;
  tagline: string;
  price: string;
  cta: string;
  ctaLink: string | null;
  highlighted?: boolean;
  features: string[];
}

interface Faq {
  question: string;
  answer: string;
}

@Component({
  selector: 'app-landing',
  imports: [RouterLink, Icon, Badge],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
})
export class Landing {
  readonly features: Feature[] = [
    {
      icon: 'bot',
      title: 'AI stock analysis engine',
      description: 'Technical, fundamental, news, sentiment, and market context fused into one explainable BUY / SELL / HOLD view — with confidence and risk, never certainty.',
    },
    {
      icon: 'candles',
      title: 'Professional charting',
      description: 'Multi-timeframe candlestick charts with RSI, MACD, Supertrend, Ichimoku, Fibonacci, and drawing tools built for serious technical research.',
    },
    {
      icon: 'funnel',
      title: 'Advanced screener',
      description: 'Screen the NSE & BSE universe on technical and fundamental factors — or start from curated scans like breakout, momentum, or undervalued.',
    },
    {
      icon: 'briefcase',
      title: 'Portfolio & risk tools',
      description: 'Track holdings, allocation, and realised/unrealised P&L, with position sizing, drawdown, and concentration risk built in.',
    },
    {
      icon: 'newspaper',
      title: 'News & sentiment intelligence',
      description: 'AI-summarised company, sector, and macro news with sentiment classification — every item sourced and timestamped.',
    },
    {
      icon: 'flask',
      title: 'Strategy lab & backtesting',
      description: 'Design rule-based strategies and validate them with walk-forward backtests, equity curves, and benchmark comparisons.',
    },
  ];

  readonly aiChecklist = [
    'Technical trend, momentum, and volume analysis',
    'Fundamental health: growth, margins, debt, valuation',
    'News & announcement sentiment, with source citations',
    'Market and sector context, including breadth and volatility',
    'A calibrated confidence score — flagged "insufficient data" when it should be',
  ];

  readonly pricing: PricingTier[] = [
    {
      name: 'Free',
      tagline: 'For getting started',
      price: 'Free',
      cta: 'Get started',
      ctaLink: '/signup',
      features: ['Market dashboard & watchlists', 'Core technical charts', 'Demo AI signals', 'Manual portfolio tracking'],
    },
    {
      name: 'Pro',
      tagline: 'For active traders',
      price: 'Coming soon',
      cta: 'Join the waitlist',
      ctaLink: null,
      highlighted: true,
      features: ['Full AI research reports', 'Advanced screener & alerts', 'Strategy lab & backtesting', 'Options analytics'],
    },
    {
      name: 'Elite',
      tagline: 'For serious investors',
      price: 'Coming soon',
      cta: 'Join the waitlist',
      ctaLink: null,
      features: ['Everything in Pro', 'Priority data refresh', 'Advanced risk analytics', 'Early access to new markets'],
    },
  ];

  readonly faqs: Faq[] = [
    {
      question: 'Is this connected to live NSE/BSE market data right now?',
      answer:
        'Not yet. This build uses clearly labeled demo data while we finalize licensed data-provider integrations. Every screen that shows sample data carries a visible "Demo data" badge.',
    },
    {
      question: 'Can I place real trades from NEXUS AI?',
      answer:
        'No. Live order execution is disabled by design. We are building paper trading and a full prediction-accuracy track record first, and live trading will only ship behind authorized broker integration and explicit consent.',
    },
    {
      question: 'How trustworthy are the AI signals?',
      answer:
        'Every signal ships with its confidence score, contributing factors, and risk score — never a guarantee. We never present an uncalibrated score as a statistically validated probability.',
    },
    {
      question: 'Which markets are supported?',
      answer: 'NSE and BSE first. The architecture is multi-market-ready, so US and other markets can be added later.',
    },
    {
      question: 'What does the paid plan include?',
      answer: 'Pro and Elite tiers are being finalized — join the waitlist and we will notify you as pricing and billing go live.',
    },
  ];

  readonly openFaq = signal<number | null>(0);

  toggleFaq(i: number): void {
    this.openFaq.set(this.openFaq() === i ? null : i);
  }
}
