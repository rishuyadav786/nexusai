import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { MarketApi } from '../../../../core/api/market-api.service';
import { GlassCard } from '../../../../shared/ui/glass-card/glass-card';
import { DemoBadge } from '../../../../shared/ui/demo-badge/demo-badge';
import { LiveBadge } from '../../../../shared/ui/live-badge/live-badge';
import { Badge, BadgeTone } from '../../../../shared/ui/badge/badge';
import { NewsSentiment } from '../../../../core/models/models';

const SENTIMENT_TONE: Record<NewsSentiment, BadgeTone> = {
  positive: 'good',
  negative: 'critical',
  neutral: 'neutral',
};

@Component({
  selector: 'app-news-widget',
  imports: [GlassCard, DemoBadge, LiveBadge, Badge, DatePipe],
  templateUrl: './news-widget.html',
  styleUrl: './news-widget.scss',
})
export class NewsWidget {
  private readonly marketApi = inject(MarketApi);

  readonly isLive = toSignal(
    this.marketApi.getStatus().pipe(
      map((s) => s.liveMarketData),
      catchError(() => of(false)),
    ),
    { initialValue: false },
  );

  readonly news = toSignal(this.marketApi.getNews().pipe(catchError(() => of([]))), { initialValue: [] });

  tone(sentiment: NewsSentiment): BadgeTone {
    return SENTIMENT_TONE[sentiment];
  }
}
