import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MarketApi } from '../../core/api/market-api.service';
import { StrategyApi } from '../../core/api/strategy-api.service';
import { StockRecord, StrategyBacktestResult } from '../../core/models/api-models';
import { Button } from '../../shared/ui/button/button';
import { DemoBadge } from '../../shared/ui/demo-badge/demo-badge';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { Field } from '../../shared/ui/field/field';
import { GlassCard } from '../../shared/ui/glass-card/glass-card';
import { Sparkline } from '../../shared/ui/sparkline/sparkline';

@Component({
  selector: 'app-strategy-lab',
  imports: [GlassCard, DemoBadge, Field, Button, EmptyState, Sparkline, DecimalPipe, DatePipe],
  templateUrl: './strategy-lab.html',
  styleUrl: './strategy-lab.scss',
})
export class StrategyLab {
  private readonly marketApi = inject(MarketApi);
  private readonly strategyApi = inject(StrategyApi);

  readonly stocks = toSignal(this.marketApi.getStocks().pipe(catchError(() => of([] as StockRecord[]))), {
    initialValue: [] as StockRecord[],
  });

  readonly symbol = signal('');
  readonly fastPeriod = signal<number | null>(10);
  readonly slowPeriod = signal<number | null>(30);
  readonly initialCapital = signal<number | null>(100000);

  readonly running = signal(false);
  readonly error = signal<string | null>(null);
  readonly result = signal<StrategyBacktestResult | null>(null);

  toNum(event: Event): number | null {
    const value = (event.target as HTMLInputElement).value.trim();
    return value === '' ? null : Number(value);
  }

  run(): void {
    const symbol = this.symbol();
    const fastPeriod = this.fastPeriod();
    const slowPeriod = this.slowPeriod();
    const initialCapital = this.initialCapital();
    this.error.set(null);

    if (!symbol || !fastPeriod || !slowPeriod || !initialCapital) {
      this.error.set('Pick a symbol and fill in both MA periods and starting capital.');
      return;
    }
    if (fastPeriod >= slowPeriod) {
      this.error.set('The fast MA period must be shorter than the slow MA period.');
      return;
    }

    this.running.set(true);
    this.strategyApi.backtest(symbol, fastPeriod, slowPeriod, initialCapital).subscribe({
      next: (res) => {
        this.result.set(res);
        this.running.set(false);
      },
      error: (err: unknown) => {
        this.running.set(false);
        const message = err instanceof HttpErrorResponse ? (err.error?.error as string | undefined) : undefined;
        this.error.set(message ?? 'The backtest failed to run.');
      },
    });
  }

  equitySeries(): number[] {
    return this.result()?.equityCurve.map((e) => e.equity) ?? [];
  }
}
