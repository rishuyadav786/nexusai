import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MarketApi } from '../../../../core/api/market-api.service';
import { Sparkline } from '../../../../shared/ui/sparkline/sparkline';
import { DemoBadge } from '../../../../shared/ui/demo-badge/demo-badge';
import { LiveBadge } from '../../../../shared/ui/live-badge/live-badge';

@Component({
  selector: 'app-market-strip',
  imports: [Sparkline, DecimalPipe, DemoBadge, LiveBadge],
  templateUrl: './market-strip.html',
  styleUrl: './market-strip.scss',
})
export class MarketStrip {
  private readonly marketApi = inject(MarketApi);

  private readonly response = toSignal(
    this.marketApi.getIndices().pipe(catchError(() => of({ indices: [], live: false }))),
    { initialValue: { indices: [], live: false } },
  );

  readonly indices = computed(() => this.response().indices);
  readonly isLive = computed(() => this.response().live);
}
