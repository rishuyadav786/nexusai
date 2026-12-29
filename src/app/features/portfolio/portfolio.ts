import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { MarketApi } from '../../core/api/market-api.service';
import { PortfolioApi } from '../../core/api/portfolio-api.service';
import { PortfolioHoldingApi } from '../../core/models/api-models';
import { Button } from '../../shared/ui/button/button';
import { DemoBadge } from '../../shared/ui/demo-badge/demo-badge';
import { LiveBadge } from '../../shared/ui/live-badge/live-badge';
import { Donut } from '../../shared/ui/donut/donut';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { Field } from '../../shared/ui/field/field';
import { GlassCard } from '../../shared/ui/glass-card/glass-card';
import { Icon } from '../../shared/ui/icon/icon';

@Component({
  selector: 'app-portfolio',
  imports: [GlassCard, DemoBadge, LiveBadge, Donut, EmptyState, Field, Button, Icon, DecimalPipe, RouterLink],
  templateUrl: './portfolio.html',
  styleUrl: './portfolio.scss',
})
export class Portfolio {
  private readonly portfolioApi = inject(PortfolioApi);
  private readonly marketApi = inject(MarketApi);

  readonly isLive = toSignal(
    this.marketApi.getStatus().pipe(
      map((s) => s.liveMarketData),
      catchError(() => of(false)),
    ),
    { initialValue: false },
  );

  readonly stocks = toSignal(this.marketApi.getStocks().pipe(catchError(() => of([]))), { initialValue: [] });
  readonly holdings = signal<PortfolioHoldingApi[]>([]);
  readonly loading = signal(true);

  readonly symbol = signal('');
  readonly quantity = signal<number | null>(null);
  readonly avgPrice = signal<number | null>(null);
  readonly addError = signal<string | null>(null);
  readonly adding = signal(false);

  readonly editingId = signal<string | null>(null);
  readonly editQuantity = signal<number | null>(null);
  readonly editAvgPrice = signal<number | null>(null);

  readonly isEmpty = computed(() => !this.loading() && this.holdings().length === 0);
  readonly currentValue = computed(() => this.holdings().reduce((sum, h) => sum + h.currentValue, 0));
  readonly investedValue = computed(() => this.holdings().reduce((sum, h) => sum + h.investedValue, 0));
  readonly pnl = computed(() => this.currentValue() - this.investedValue());
  readonly pnlPct = computed(() => (this.investedValue() > 0 ? (this.pnl() / this.investedValue()) * 100 : 0));

  readonly allocation = computed(() => {
    const holdings = this.holdings();
    const total = this.currentValue();
    if (total <= 0) return [];
    const bySector = new Map<string, number>();
    for (const h of holdings) {
      bySector.set(h.sector, (bySector.get(h.sector) ?? 0) + h.currentValue);
    }
    return [...bySector.entries()].map(([label, value]) => ({ label, value: (value / total) * 100 }));
  });

  constructor() {
    this.refresh();
  }

  toNum(event: Event): number | null {
    const value = (event.target as HTMLInputElement).value.trim();
    return value === '' ? null : Number(value);
  }

  private refresh(): void {
    this.loading.set(true);
    this.portfolioApi
      .list()
      .pipe(catchError(() => of([])))
      .subscribe((list) => {
        this.holdings.set(list);
        this.loading.set(false);
      });
  }

  addHolding(): void {
    this.addError.set(null);
    const symbol = this.symbol().trim().toUpperCase();
    const quantity = this.quantity();
    const avgPrice = this.avgPrice();
    if (!symbol || !quantity || !avgPrice) {
      this.addError.set('Pick a symbol and enter a quantity and average price.');
      return;
    }
    this.adding.set(true);
    this.portfolioApi.add(symbol, quantity, avgPrice).subscribe({
      next: () => {
        this.adding.set(false);
        this.symbol.set('');
        this.quantity.set(null);
        this.avgPrice.set(null);
        this.refresh();
      },
      error: (err) => {
        this.adding.set(false);
        this.addError.set(err?.error?.error ?? 'Could not add this holding.');
      },
    });
  }

  startEdit(holding: PortfolioHoldingApi): void {
    this.editingId.set(holding.id);
    this.editQuantity.set(holding.quantity);
    this.editAvgPrice.set(holding.avgPrice);
  }

  cancelEdit(): void {
    this.editingId.set(null);
  }

  saveEdit(id: string): void {
    const quantity = this.editQuantity();
    const avgPrice = this.editAvgPrice();
    if (!quantity || !avgPrice) return;
    this.portfolioApi.update(id, { quantity, avgPrice }).subscribe(() => {
      this.editingId.set(null);
      this.refresh();
    });
  }

  remove(id: string): void {
    this.portfolioApi.remove(id).subscribe(() => this.refresh());
  }
}
