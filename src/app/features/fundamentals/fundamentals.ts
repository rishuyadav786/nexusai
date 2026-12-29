import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { AiApi } from '../../core/api/ai-api.service';
import { MarketApi } from '../../core/api/market-api.service';
import { AiSignal, QuickQuote } from '../../core/models/models';
import { Candle, StockAnalysisReport, StockRecord } from '../../core/models/api-models';
import { Badge, BadgeTone } from '../../shared/ui/badge/badge';
import { Button } from '../../shared/ui/button/button';
import { DemoBadge } from '../../shared/ui/demo-badge/demo-badge';
import { LiveBadge } from '../../shared/ui/live-badge/live-badge';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { Field } from '../../shared/ui/field/field';
import { GlassCard } from '../../shared/ui/glass-card/glass-card';
import { Icon } from '../../shared/ui/icon/icon';
import { CandlestickChart } from '../charts/candlestick-chart/candlestick-chart';

const SIGNAL_TONE: Record<AiSignal, BadgeTone> = {
  BUY: 'good',
  SELL: 'critical',
  HOLD: 'neutral',
  WAIT: 'warning',
};

const QUARTER_LABELS = ['Q-5', 'Q-4', 'Q-3', 'Q-2', 'Q-1', 'Latest'];

@Component({
  selector: 'app-fundamentals',
  imports: [GlassCard, DemoBadge, LiveBadge, Field, Button, Badge, EmptyState, Icon, DecimalPipe, CandlestickChart],
  templateUrl: './fundamentals.html',
  styleUrl: './fundamentals.scss',
})
export class Fundamentals {
  private readonly marketApi = inject(MarketApi);
  private readonly aiApi = inject(AiApi);
  private readonly route = inject(ActivatedRoute);

  readonly isLive = toSignal(
    this.marketApi.getStatus().pipe(
      map((s) => s.liveMarketData),
      catchError(() => of(false)),
    ),
    { initialValue: false },
  );

  readonly stocks = toSignal(this.marketApi.getStocks().pipe(catchError(() => of([] as StockRecord[]))), {
    initialValue: [] as StockRecord[],
  });

  readonly symbol = signal('');
  readonly selectedStock = signal<StockRecord | null>(null);
  readonly quarterLabels = QUARTER_LABELS;

  readonly liveQuote = signal<QuickQuote | null>(null);
  readonly quoteLoading = signal(false);
  readonly quoteError = signal<string | null>(null);

  readonly analysis = signal<StockAnalysisReport | null>(null);
  readonly analysisLoading = signal(false);
  readonly analysisUnavailable = signal(false);
  readonly analysisError = signal<string | null>(null);

  readonly candles = toSignal(
    toObservable(this.symbol).pipe(
      switchMap((symbol) => (symbol ? this.marketApi.getCandles(symbol) : of([] as Candle[]))),
      catchError(() => of([] as Candle[])),
    ),
    { initialValue: [] as Candle[] },
  );

  readonly latestCandle = computed(() => {
    const bars = this.candles();
    return bars.length > 0 ? bars[bars.length - 1] : null;
  });

  private readonly queryParams = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  constructor() {
    effect(() => {
      const all = this.stocks();
      const params = this.queryParams();
      if (all.length === 0) return;

      const queriedSymbol = params.get('symbol');
      const queriedName = params.get('name');
      const queriedSource = params.get('source');

      if (queriedSymbol && queriedSource === 'live') {
        this.lookupLive(queriedName ?? queriedSymbol);
        return;
      }
      if (queriedSymbol && all.some((s) => s.symbol === queriedSymbol)) {
        this.onSymbolChange(queriedSymbol);
        return;
      }
      if (!this.symbol() && !this.liveQuote()) {
        this.onSymbolChange(all[0].symbol);
      }
    });
  }

  onSymbolChange(value: string): void {
    this.liveQuote.set(null);
    this.quoteError.set(null);
    this.symbol.set(value);
    this.selectedStock.set(this.stocks().find((s) => s.symbol === value) ?? null);
    this.analysis.set(null);
    this.analysisError.set(null);
    this.analysisUnavailable.set(false);
  }

  lookupLive(query: string): void {
    this.selectedStock.set(null);
    this.symbol.set('');
    this.liveQuote.set(null);
    this.quoteError.set(null);
    this.quoteLoading.set(true);
    this.marketApi.quote(query).subscribe({
      next: (quote) => {
        this.liveQuote.set(quote);
        this.quoteLoading.set(false);
      },
      error: () => {
        this.quoteLoading.set(false);
        this.quoteError.set(`Could not find live data for "${query}" right now.`);
      },
    });
  }

  barHeight(value: number, series: number[]): number {
    const max = Math.max(...series, 1);
    return Math.max(6, Math.round((value / max) * 100));
  }

  runAnalysis(): void {
    const symbol = this.symbol();
    if (!symbol) return;
    this.analysisLoading.set(true);
    this.analysisUnavailable.set(false);
    this.analysisError.set(null);
    this.aiApi.stockAnalysis(symbol).subscribe({
      next: (report) => {
        this.analysis.set(report);
        this.analysisLoading.set(false);
      },
      error: (err: unknown) => {
        this.analysisLoading.set(false);
        if (err instanceof HttpErrorResponse && err.status === 503) {
          this.analysisUnavailable.set(true);
        } else {
          const message = err instanceof HttpErrorResponse ? (err.error?.error as string | undefined) : undefined;
          this.analysisError.set(message ?? 'The analysis engine failed to respond.');
        }
      },
    });
  }

  tone(signal: AiSignal): BadgeTone {
    return SIGNAL_TONE[signal];
  }
}
