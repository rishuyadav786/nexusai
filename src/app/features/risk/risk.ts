import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MarketApi } from '../../core/api/market-api.service';
import { PortfolioApi } from '../../core/api/portfolio-api.service';
import { Candle, PortfolioHoldingApi } from '../../core/models/api-models';
import { Field } from '../../shared/ui/field/field';
import { GlassCard } from '../../shared/ui/glass-card/glass-card';
import { DemoBadge } from '../../shared/ui/demo-badge/demo-badge';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { Badge, BadgeTone } from '../../shared/ui/badge/badge';

interface VolatilityRow {
  symbol: string;
  weightPct: number;
  annualizedVolPct: number;
  maxDrawdownPct: number;
}

function realizedVolatilityPct(candles: Candle[]): number {
  const returns: number[] = [];
  for (let i = 1; i < candles.length; i++) {
    returns.push(Math.log(candles[i].close / candles[i - 1].close));
  }
  if (returns.length < 2) return 0;
  const mean = returns.reduce((s, r) => s + r, 0) / returns.length;
  const variance = returns.reduce((s, r) => s + (r - mean) ** 2, 0) / (returns.length - 1);
  return Math.sqrt(variance) * Math.sqrt(252) * 100;
}

function maxDrawdownPct(candles: Candle[]): number {
  let peak = -Infinity;
  let worst = 0;
  for (const c of candles) {
    peak = Math.max(peak, c.close);
    worst = Math.max(worst, ((peak - c.close) / peak) * 100);
  }
  return worst;
}

@Component({
  selector: 'app-risk',
  imports: [GlassCard, DemoBadge, Field, EmptyState, Badge, DecimalPipe],
  templateUrl: './risk.html',
  styleUrl: './risk.scss',
})
export class Risk {
  private readonly portfolioApi = inject(PortfolioApi);
  private readonly marketApi = inject(MarketApi);

  readonly capital = signal<number | null>(100000);
  readonly riskPct = signal<number | null>(1);
  readonly entryPrice = signal<number | null>(null);
  readonly stopPrice = signal<number | null>(null);

  readonly riskAmount = computed(() => ((this.capital() ?? 0) * (this.riskPct() ?? 0)) / 100);
  readonly perShareRisk = computed(() => Math.abs((this.entryPrice() ?? 0) - (this.stopPrice() ?? 0)));
  readonly suggestedQty = computed(() => (this.perShareRisk() > 0 ? Math.floor(this.riskAmount() / this.perShareRisk()) : 0));
  readonly positionValue = computed(() => this.suggestedQty() * (this.entryPrice() ?? 0));
  readonly positionPctOfCapital = computed(() => ((this.capital() ?? 0) > 0 ? (this.positionValue() / (this.capital() ?? 1)) * 100 : 0));

  readonly holdings = signal<PortfolioHoldingApi[]>([]);
  readonly loading = signal(true);
  readonly volatility = signal<VolatilityRow[]>([]);
  readonly volatilityLoading = signal(false);

  readonly totalValue = computed(() => this.holdings().reduce((sum, h) => sum + h.currentValue, 0));

  readonly largestHolding = computed(() => {
    const holdings = this.holdings();
    if (holdings.length === 0) return null;
    return [...holdings].sort((a, b) => b.currentValue - a.currentValue)[0];
  });

  readonly largestHoldingPct = computed(() => {
    const largest = this.largestHolding();
    const total = this.totalValue();
    return largest && total > 0 ? (largest.currentValue / total) * 100 : 0;
  });

  readonly sectorConcentration = computed(() => {
    const holdings = this.holdings();
    const total = this.totalValue();
    if (total <= 0) return [];
    const bySector = new Map<string, number>();
    for (const h of holdings) bySector.set(h.sector, (bySector.get(h.sector) ?? 0) + h.currentValue);
    return [...bySector.entries()]
      .map(([sector, value]) => ({ sector, pct: (value / total) * 100 }))
      .sort((a, b) => b.pct - a.pct);
  });

  readonly largestSectorPct = computed(() => this.sectorConcentration()[0]?.pct ?? 0);

  toNum(event: Event): number | null {
    const value = (event.target as HTMLInputElement).value.trim();
    return value === '' ? null : Number(value);
  }

  concentrationTone(pct: number): BadgeTone {
    if (pct >= 40) return 'critical';
    if (pct >= 25) return 'warning';
    return 'good';
  }

  constructor() {
    this.portfolioApi
      .list()
      .pipe(catchError(() => of([])))
      .subscribe((list) => {
        this.holdings.set(list);
        this.loading.set(false);
        this.loadVolatility(list);
      });
  }

  private loadVolatility(holdings: PortfolioHoldingApi[]): void {
    const top = [...holdings].sort((a, b) => b.currentValue - a.currentValue).slice(0, 6);
    if (top.length === 0) return;
    const total = this.totalValue();
    this.volatilityLoading.set(true);
    forkJoin(top.map((h) => this.marketApi.getCandles(h.symbol).pipe(catchError(() => of([] as Candle[]))))).subscribe((results) => {
      this.volatility.set(
        top.map((h, i) => ({
          symbol: h.symbol,
          weightPct: total > 0 ? (h.currentValue / total) * 100 : 0,
          annualizedVolPct: realizedVolatilityPct(results[i] ?? []),
          maxDrawdownPct: maxDrawdownPct(results[i] ?? []),
        })),
      );
      this.volatilityLoading.set(false);
    });
  }
}
