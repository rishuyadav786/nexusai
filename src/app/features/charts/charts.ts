import { DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { MarketApi } from '../../core/api/market-api.service';
import { Candle, StockRecord } from '../../core/models/api-models';
import { DemoBadge } from '../../shared/ui/demo-badge/demo-badge';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { Field } from '../../shared/ui/field/field';
import { GlassCard } from '../../shared/ui/glass-card/glass-card';
import { Segmented, SegmentedOption } from '../../shared/ui/segmented/segmented';
import { CandlestickChart } from './candlestick-chart/candlestick-chart';

const RANGE_OPTIONS: SegmentedOption[] = [
  { value: '30', label: '1M' },
  { value: '60', label: '2M' },
  { value: '90', label: '3M' },
];

@Component({
  selector: 'app-charts',
  imports: [GlassCard, DemoBadge, Field, Segmented, EmptyState, CandlestickChart, DecimalPipe],
  templateUrl: './charts.html',
  styleUrl: './charts.scss',
})
export class Charts {
  private readonly marketApi = inject(MarketApi);

  readonly stocks = toSignal(this.marketApi.getStocks().pipe(catchError(() => of([] as StockRecord[]))), {
    initialValue: [] as StockRecord[],
  });

  readonly symbol = signal('');
  readonly rangeOptions = RANGE_OPTIONS;
  readonly range = signal('90');

  readonly selectedStock = computed(() => this.stocks().find((s) => s.symbol === this.symbol()) ?? null);

  readonly candles = toSignal(
    toObservable(this.symbol).pipe(
      switchMap((symbol) => (symbol ? this.marketApi.getCandles(symbol) : of([] as Candle[]))),
      catchError(() => of([] as Candle[])),
    ),
    { initialValue: [] as Candle[] },
  );

  readonly visibleCandles = computed(() => {
    const bars = Number(this.range());
    const all = this.candles();
    return all.slice(Math.max(0, all.length - bars));
  });

  readonly latestCandle = computed(() => {
    const bars = this.visibleCandles();
    return bars.length > 0 ? bars[bars.length - 1] : null;
  });

  constructor() {
    effect(() => {
      const all = this.stocks();
      if (all.length > 0 && !this.symbol()) {
        this.symbol.set(all[0].symbol);
      }
    });
  }

  onSymbolChange(value: string): void {
    this.symbol.set(value);
  }
}
