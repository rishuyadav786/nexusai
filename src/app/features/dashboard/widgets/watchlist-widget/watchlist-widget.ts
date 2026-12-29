import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { WatchlistApi } from '../../../../core/api/watchlist-api.service';
import { MarketApi } from '../../../../core/api/market-api.service';
import { GlassCard } from '../../../../shared/ui/glass-card/glass-card';
import { DemoBadge } from '../../../../shared/ui/demo-badge/demo-badge';
import { LiveBadge } from '../../../../shared/ui/live-badge/live-badge';
import { EmptyState } from '../../../../shared/ui/empty-state/empty-state';

@Component({
  selector: 'app-watchlist-widget',
  imports: [GlassCard, DemoBadge, LiveBadge, DecimalPipe, RouterLink, EmptyState],
  templateUrl: './watchlist-widget.html',
  styleUrl: './watchlist-widget.scss',
})
export class WatchlistWidget {
  private readonly watchlistApi = inject(WatchlistApi);
  private readonly marketApi = inject(MarketApi);

  readonly isLive = toSignal(
    this.marketApi.getStatus().pipe(
      map((s) => s.liveMarketData),
      catchError(() => of(false)),
    ),
    { initialValue: false },
  );

  private readonly lists = toSignal(this.watchlistApi.list().pipe(catchError(() => of([]))), { initialValue: [] });

  readonly items = computed(() => this.lists()[0]?.items ?? []);
  readonly isEmpty = computed(() => this.items().length === 0);
}
