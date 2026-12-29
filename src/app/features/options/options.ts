import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { MarketApi } from '../../core/api/market-api.service';
import { OptionsApi } from '../../core/api/options-api.service';
import { OptionsChain, StockRecord } from '../../core/models/api-models';
import { DemoBadge } from '../../shared/ui/demo-badge/demo-badge';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { Field } from '../../shared/ui/field/field';
import { GlassCard } from '../../shared/ui/glass-card/glass-card';
import { Segmented, SegmentedOption } from '../../shared/ui/segmented/segmented';

const SIDE_OPTIONS: SegmentedOption[] = [
  { value: 'call', label: 'Long call' },
  { value: 'put', label: 'Long put' },
];

interface PayoffPoint {
  x: number;
  y: number;
}

@Component({
  selector: 'app-options',
  imports: [GlassCard, DemoBadge, Field, Segmented, EmptyState, DecimalPipe, DatePipe],
  templateUrl: './options.html',
  styleUrl: './options.scss',
})
export class Options {
  private readonly marketApi = inject(MarketApi);
  private readonly optionsApi = inject(OptionsApi);

  readonly stocks = toSignal(this.marketApi.getStocks().pipe(catchError(() => of([] as StockRecord[]))), {
    initialValue: [] as StockRecord[],
  });

  readonly symbol = signal('');
  readonly side = signal<'call' | 'put'>('call');
  readonly sideOptions = SIDE_OPTIONS;
  readonly selectedStrike = signal<number | null>(null);

  readonly chain = toSignal(
    toObservable(this.symbol).pipe(
      switchMap((symbol) => (symbol ? this.optionsApi.chain(symbol) : of(null))),
      catchError(() => of(null)),
    ),
    { initialValue: null as OptionsChain | null },
  );

  readonly atmStrike = computed(() => {
    const chain = this.chain();
    if (!chain || chain.strikes.length === 0) return null;
    return chain.strikes.reduce((closest, row) => (Math.abs(row.strike - chain.spot) < Math.abs(closest.strike - chain.spot) ? row : closest));
  });

  readonly activeStrike = computed(() => {
    const chain = this.chain();
    if (!chain) return null;
    const chosen = this.selectedStrike();
    return chain.strikes.find((r) => r.strike === chosen) ?? this.atmStrike();
  });

  readonly payoffPoints = computed<PayoffPoint[]>(() => {
    const chain = this.chain();
    const strikeRow = this.activeStrike();
    if (!chain || !strikeRow) return [];
    const strike = strikeRow.strike;
    const premium = this.side() === 'call' ? strikeRow.call.premium : strikeRow.put.premium;
    const lowSpot = chain.spot * 0.8;
    const highSpot = chain.spot * 1.2;
    const steps = 40;
    const points: PayoffPoint[] = [];
    for (let i = 0; i <= steps; i++) {
      const spotAtExpiry = lowSpot + ((highSpot - lowSpot) * i) / steps;
      const intrinsic = this.side() === 'call' ? Math.max(0, spotAtExpiry - strike) : Math.max(0, strike - spotAtExpiry);
      points.push({ x: spotAtExpiry, y: intrinsic - premium });
    }
    return points;
  });

  readonly payoffPolyline = computed(() => {
    const points = this.payoffPoints();
    if (points.length === 0) return '';
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const maxAbsY = Math.max(...ys.map((y) => Math.abs(y)), 1);
    const w = 600;
    const h = 160;
    return points
      .map((p) => {
        const x = ((p.x - minX) / (maxX - minX || 1)) * w;
        const y = h / 2 - (p.y / maxAbsY) * (h / 2 - 8);
        return `${x},${y}`;
      })
      .join(' ');
  });

  readonly breakeven = computed(() => {
    const strikeRow = this.activeStrike();
    if (!strikeRow) return null;
    const premium = this.side() === 'call' ? strikeRow.call.premium : strikeRow.put.premium;
    return this.side() === 'call' ? strikeRow.strike + premium : strikeRow.strike - premium;
  });

  constructor() {
    effect(() => {
      const all = this.stocks();
      if (all.length > 0 && !this.symbol()) {
        this.symbol.set(all[0].symbol);
      }
    });
    effect(() => {
      const atm = this.atmStrike();
      if (atm && this.selectedStrike() === null) {
        this.selectedStrike.set(atm.strike);
      }
    });
  }

  onSymbolChange(value: string): void {
    this.symbol.set(value);
    this.selectedStrike.set(null);
  }
}
