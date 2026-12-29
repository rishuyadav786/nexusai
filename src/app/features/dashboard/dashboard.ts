import { Component, computed, inject } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { MarketStrip } from './widgets/market-strip/market-strip';
import { MoversCard } from './widgets/movers-card/movers-card';
import { AiSummaryCard } from './widgets/ai-summary-card/ai-summary-card';
import { NewsWidget } from './widgets/news-widget/news-widget';
import { PortfolioWidget } from './widgets/portfolio-widget/portfolio-widget';
import { WatchlistWidget } from './widgets/watchlist-widget/watchlist-widget';
import { SignalsWidget } from './widgets/signals-widget/signals-widget';

@Component({
  selector: 'app-dashboard',
  imports: [MarketStrip, MoversCard, AiSummaryCard, NewsWidget, PortfolioWidget, WatchlistWidget, SignalsWidget],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  readonly auth = inject(AuthService);

  readonly firstName = computed(() => this.auth.currentUser()?.name.split(' ')[0] ?? 'there');
}
