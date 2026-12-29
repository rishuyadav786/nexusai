import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ScreenerApi } from '../../core/api/screener-api.service';
import { ScreenerFilters, SavedScreener, StockRecord } from '../../core/models/api-models';
import { Button } from '../../shared/ui/button/button';
import { DemoBadge } from '../../shared/ui/demo-badge/demo-badge';
import { LiveBadge } from '../../shared/ui/live-badge/live-badge';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { Field } from '../../shared/ui/field/field';
import { GlassCard } from '../../shared/ui/glass-card/glass-card';
import { Icon } from '../../shared/ui/icon/icon';
import { Segmented, SegmentedOption } from '../../shared/ui/segmented/segmented';
import { Sparkline } from '../../shared/ui/sparkline/sparkline';

const TREND_OPTIONS: SegmentedOption[] = [
  { value: '', label: 'Any' },
  { value: 'up', label: 'Up' },
  { value: 'down', label: 'Down' },
  { value: 'flat', label: 'Flat' },
];

@Component({
  selector: 'app-screener',
  imports: [GlassCard, DemoBadge, LiveBadge, Field, Button, Segmented, Sparkline, EmptyState, Icon, DecimalPipe, RouterLink],
  templateUrl: './screener.html',
  styleUrl: './screener.scss',
})
export class Screener {
  private readonly screenerApi = inject(ScreenerApi);

  readonly isLive = signal(false);
  readonly trendOptions = TREND_OPTIONS;
  readonly sectors = toSignal(this.screenerApi.sectors().pipe(catchError(() => of({ sectors: [] as string[] }))), {
    initialValue: { sectors: [] as string[] },
  });

  readonly savedScreeners = signal<SavedScreener[]>([]);

  readonly sector = signal('');
  readonly minPrice = signal<number | null>(null);
  readonly maxPrice = signal<number | null>(null);
  readonly minPe = signal<number | null>(null);
  readonly maxPe = signal<number | null>(null);
  readonly minRoe = signal<number | null>(null);
  readonly trend = signal('');
  readonly screenerName = signal('');

  readonly results = signal<StockRecord[] | null>(null);
  readonly running = signal(false);
  readonly hasSearched = signal(false);
  readonly saveMessage = signal<string | null>(null);

  constructor() {
    this.refreshSaved();
    this.run();
  }

  toNum(event: Event): number | null {
    const value = (event.target as HTMLInputElement).value.trim();
    return value === '' ? null : Number(value);
  }

  private buildFilters(): ScreenerFilters {
    const filters: ScreenerFilters = {};
    if (this.sector()) filters.sector = this.sector();
    if (this.minPrice() !== null) filters.minPrice = this.minPrice()!;
    if (this.maxPrice() !== null) filters.maxPrice = this.maxPrice()!;
    if (this.minPe() !== null) filters.minPe = this.minPe()!;
    if (this.maxPe() !== null) filters.maxPe = this.maxPe()!;
    if (this.minRoe() !== null) filters.minRoe = this.minRoe()!;
    if (this.trend()) filters.trend = this.trend() as 'up' | 'down' | 'flat';
    return filters;
  }

  run(): void {
    this.running.set(true);
    this.hasSearched.set(true);
    this.screenerApi
      .run(this.buildFilters())
      .pipe(catchError(() => of({ count: 0, results: [] as StockRecord[], liveMarketData: false })))
      .subscribe((res) => {
        this.results.set(res.results);
        this.isLive.set(res.liveMarketData);
        this.running.set(false);
      });
  }

  reset(): void {
    this.sector.set('');
    this.minPrice.set(null);
    this.maxPrice.set(null);
    this.minPe.set(null);
    this.maxPe.set(null);
    this.minRoe.set(null);
    this.trend.set('');
    this.run();
  }

  save(): void {
    const name = this.screenerName().trim();
    if (!name) return;
    this.screenerApi.save(name, this.buildFilters()).subscribe({
      next: () => {
        this.screenerName.set('');
        this.saveMessage.set('Screener saved.');
        setTimeout(() => this.saveMessage.set(null), 2500);
        this.refreshSaved();
      },
      error: () => this.saveMessage.set('Could not save the screener.'),
    });
  }

  loadSaved(saved: SavedScreener): void {
    const f = saved.filters;
    this.sector.set(f.sector ?? '');
    this.minPrice.set(f.minPrice ?? null);
    this.maxPrice.set(f.maxPrice ?? null);
    this.minPe.set(f.minPe ?? null);
    this.maxPe.set(f.maxPe ?? null);
    this.minRoe.set(f.minRoe ?? null);
    this.trend.set(f.trend ?? '');
    this.run();
  }

  removeSaved(id: string): void {
    this.screenerApi.remove(id).subscribe(() => this.refreshSaved());
  }

  private refreshSaved(): void {
    this.screenerApi
      .list()
      .pipe(catchError(() => of([])))
      .subscribe((list) => this.savedScreeners.set(list));
  }
}
