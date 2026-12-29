import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { MarketApi } from '../../core/api/market-api.service';
import { WatchlistApi } from '../../core/api/watchlist-api.service';
import { WatchlistApi as WatchlistApiModel } from '../../core/models/api-models';
import { Button } from '../../shared/ui/button/button';
import { DemoBadge } from '../../shared/ui/demo-badge/demo-badge';
import { LiveBadge } from '../../shared/ui/live-badge/live-badge';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { Field } from '../../shared/ui/field/field';
import { GlassCard } from '../../shared/ui/glass-card/glass-card';
import { Icon } from '../../shared/ui/icon/icon';
import { Segmented, SegmentedOption } from '../../shared/ui/segmented/segmented';

@Component({
  selector: 'app-watchlists',
  imports: [GlassCard, DemoBadge, LiveBadge, EmptyState, Field, Button, Icon, Segmented, DecimalPipe, RouterLink],
  templateUrl: './watchlists.html',
  styleUrl: './watchlists.scss',
})
export class Watchlists {
  private readonly watchlistApi = inject(WatchlistApi);
  private readonly marketApi = inject(MarketApi);

  readonly isLive = toSignal(
    this.marketApi.getStatus().pipe(
      map((s) => s.liveMarketData),
      catchError(() => of(false)),
    ),
    { initialValue: false },
  );

  readonly stocks = toSignal(this.marketApi.getStocks().pipe(catchError(() => of([]))), { initialValue: [] });
  readonly lists = signal<WatchlistApiModel[]>([]);
  readonly loading = signal(true);
  readonly activeId = signal<string | null>(null);

  readonly newListName = signal('');
  readonly creating = signal(false);
  readonly addSymbol = signal('');
  readonly addError = signal<string | null>(null);

  readonly tabs = computed<SegmentedOption[]>(() => this.lists().map((l) => ({ value: l.id, label: l.name })));
  readonly activeList = computed(() => this.lists().find((l) => l.id === this.activeId()) ?? null);

  constructor() {
    this.refresh();
  }

  private refresh(preferId?: string): void {
    this.loading.set(true);
    this.watchlistApi
      .list()
      .pipe(catchError(() => of([])))
      .subscribe((lists) => {
        this.lists.set(lists);
        this.loading.set(false);
        const want = preferId ?? this.activeId();
        this.activeId.set(lists.find((l) => l.id === want)?.id ?? lists[0]?.id ?? null);
      });
  }

  createList(): void {
    const name = this.newListName().trim();
    if (!name) return;
    this.creating.set(true);
    this.watchlistApi.create(name).subscribe({
      next: (created) => {
        this.creating.set(false);
        this.newListName.set('');
        this.refresh(created.id);
      },
      error: () => this.creating.set(false),
    });
  }

  removeList(id: string): void {
    this.watchlistApi.remove(id).subscribe(() => this.refresh());
  }

  addItem(): void {
    const list = this.activeList();
    const symbol = this.addSymbol().trim().toUpperCase();
    if (!list || !symbol) return;
    this.addError.set(null);
    this.watchlistApi.addItem(list.id, symbol).subscribe({
      next: () => {
        this.addSymbol.set('');
        this.refresh(list.id);
      },
      error: (err) => this.addError.set(err?.error?.error ?? 'Could not add this symbol.'),
    });
  }

  removeItem(itemId: string): void {
    const list = this.activeList();
    if (!list) return;
    this.watchlistApi.removeItem(list.id, itemId).subscribe(() => this.refresh(list.id));
  }
}
