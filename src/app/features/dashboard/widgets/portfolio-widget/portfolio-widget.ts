import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { PortfolioApi } from '../../../../core/api/portfolio-api.service';
import { MarketApi } from '../../../../core/api/market-api.service';
import { GlassCard } from '../../../../shared/ui/glass-card/glass-card';
import { DemoBadge } from '../../../../shared/ui/demo-badge/demo-badge';
import { LiveBadge } from '../../../../shared/ui/live-badge/live-badge';
import { Donut } from '../../../../shared/ui/donut/donut';
import { EmptyState } from '../../../../shared/ui/empty-state/empty-state';

@Component({
  selector: 'app-portfolio-widget',
  imports: [GlassCard, DemoBadge, LiveBadge, Donut, DecimalPipe, RouterLink, EmptyState],
  templateUrl: './portfolio-widget.html',
  styleUrl: './portfolio-widget.scss',
})
export class PortfolioWidget {
  private readonly portfolioApi = inject(PortfolioApi);
  private readonly marketApi = inject(MarketApi);

  readonly isLive = toSignal(
    this.marketApi.getStatus().pipe(
      map((s) => s.liveMarketData),
      catchError(() => of(false)),
    ),
    { initialValue: false },
  );

  private readonly holdings = toSignal(this.portfolioApi.list().pipe(catchError(() => of([]))), {
    initialValue: [],
  });

  readonly allocation = computed(() => {
    const holdings = this.holdings();
    const total = holdings.reduce((sum, h) => sum + h.currentValue, 0);
    if (total <= 0) return [];
    const bySector = new Map<string, number>();
    for (const h of holdings) {
      bySector.set(h.sector, (bySector.get(h.sector) ?? 0) + h.currentValue);
    }
    return [...bySector.entries()].map(([label, value]) => ({ label, value: (value / total) * 100 }));
  });

  readonly currentValue = computed(() => this.holdings().reduce((sum, h) => sum + h.currentValue, 0));
  readonly investedValue = computed(() => this.holdings().reduce((sum, h) => sum + h.investedValue, 0));
  readonly pnl = computed(() => this.currentValue() - this.investedValue());
  readonly pnlPct = computed(() => (this.investedValue() > 0 ? (this.pnl() / this.investedValue()) * 100 : 0));
  readonly isEmpty = computed(() => this.holdings().length === 0);
}
