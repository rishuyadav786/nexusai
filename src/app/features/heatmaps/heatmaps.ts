import { DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { MarketApi } from '../../core/api/market-api.service';
import { StockRecord } from '../../core/models/api-models';
import { DemoBadge } from '../../shared/ui/demo-badge/demo-badge';
import { LiveBadge } from '../../shared/ui/live-badge/live-badge';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { GlassCard } from '../../shared/ui/glass-card/glass-card';

interface SectorGroup {
  sector: string;
  totalMarketCap: number;
  stocks: StockRecord[];
}

@Component({
  selector: 'app-heatmaps',
  imports: [GlassCard, DemoBadge, LiveBadge, EmptyState, DecimalPipe, RouterLink],
  templateUrl: './heatmaps.html',
  styleUrl: './heatmaps.scss',
})
export class Heatmaps {
  private readonly marketApi = inject(MarketApi);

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

  readonly sectorGroups = computed<SectorGroup[]>(() => {
    const bySector = new Map<string, StockRecord[]>();
    for (const stock of this.stocks()) {
      const list = bySector.get(stock.sector) ?? [];
      list.push(stock);
      bySector.set(stock.sector, list);
    }
    return [...bySector.entries()]
      .map(([sector, stocks]) => ({
        sector,
        stocks: [...stocks].sort((a, b) => b.marketCapCr - a.marketCapCr),
        totalMarketCap: stocks.reduce((sum, s) => sum + s.marketCapCr, 0),
      }))
      .sort((a, b) => b.totalMarketCap - a.totalMarketCap);
  });

  tileGrow(stock: StockRecord): number {
    return Math.max(1, Math.round(stock.marketCapCr / 1000));
  }

  tileColor(changePct: number): string {
    const magnitude = Math.min(1, Math.abs(changePct) / 5);
    const intensity = Math.round(30 + magnitude * 60);
    const tone = changePct >= 0 ? '--gain' : '--loss';
    return `color-mix(in srgb, var(${tone}) ${intensity}%, var(--surface-3) ${100 - intensity}%)`;
  }
}
