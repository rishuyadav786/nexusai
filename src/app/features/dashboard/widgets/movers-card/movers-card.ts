import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { MarketApi } from '../../../../core/api/market-api.service';
import { GlassCard } from '../../../../shared/ui/glass-card/glass-card';
import { DemoBadge } from '../../../../shared/ui/demo-badge/demo-badge';
import { LiveBadge } from '../../../../shared/ui/live-badge/live-badge';
import { Segmented, SegmentedOption } from '../../../../shared/ui/segmented/segmented';
import { Sparkline } from '../../../../shared/ui/sparkline/sparkline';

@Component({
  selector: 'app-movers-card',
  imports: [GlassCard, DemoBadge, LiveBadge, Segmented, Sparkline, DecimalPipe, RouterLink],
  templateUrl: './movers-card.html',
  styleUrl: './movers-card.scss',
})
export class MoversCard {
  private readonly marketApi = inject(MarketApi);

  readonly isLive = toSignal(
    this.marketApi.getStatus().pipe(
      map((s) => s.liveMarketData),
      catchError(() => of(false)),
    ),
    { initialValue: false },
  );

  private readonly stocks = toSignal(this.marketApi.getStocks().pipe(catchError(() => of([]))), {
    initialValue: [],
  });

  readonly tabs: SegmentedOption[] = [
    { value: 'gainers', label: 'Top Gainers' },
    { value: 'losers', label: 'Top Losers' },
    { value: 'active', label: 'Most Active' },
  ];

  readonly activeTab = signal<string>('gainers');

  readonly rows = computed(() => {
    const stocks = this.stocks();
    switch (this.activeTab()) {
      case 'losers':
        return [...stocks].sort((a, b) => a.changePct - b.changePct).slice(0, 4);
      case 'active':
        return [...stocks].sort((a, b) => b.volume - a.volume).slice(0, 4);
      default:
        return [...stocks].sort((a, b) => b.changePct - a.changePct).slice(0, 4);
    }
  });
}
