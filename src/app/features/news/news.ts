import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { MarketApi } from '../../core/api/market-api.service';
import { NewsSentiment } from '../../core/models/models';
import { Badge, BadgeTone } from '../../shared/ui/badge/badge';
import { DemoBadge } from '../../shared/ui/demo-badge/demo-badge';
import { LiveBadge } from '../../shared/ui/live-badge/live-badge';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { GlassCard } from '../../shared/ui/glass-card/glass-card';
import { Segmented, SegmentedOption } from '../../shared/ui/segmented/segmented';

const SENTIMENT_TONE: Record<NewsSentiment, BadgeTone> = {
  positive: 'good',
  negative: 'critical',
  neutral: 'neutral',
};

const SENTIMENT_OPTIONS: SegmentedOption[] = [
  { value: '', label: 'All' },
  { value: 'positive', label: 'Positive' },
  { value: 'negative', label: 'Negative' },
  { value: 'neutral', label: 'Neutral' },
];

@Component({
  selector: 'app-news',
  imports: [GlassCard, DemoBadge, LiveBadge, Badge, EmptyState, Segmented, DatePipe],
  templateUrl: './news.html',
  styleUrl: './news.scss',
})
export class News {
  private readonly marketApi = inject(MarketApi);

  readonly isLive = toSignal(
    this.marketApi.getStatus().pipe(
      map((s) => s.liveMarketData),
      catchError(() => of(false)),
    ),
    { initialValue: false },
  );

  readonly news = toSignal(this.marketApi.getNews().pipe(catchError(() => of([]))), { initialValue: [] });
  readonly sentimentOptions = SENTIMENT_OPTIONS;

  readonly query = signal('');
  readonly sentiment = signal('');

  readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const sentiment = this.sentiment();
    return this.news().filter((item) => {
      if (sentiment && item.sentiment !== sentiment) return false;
      if (!q) return true;
      return (
        item.headline.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q) ||
        (item.symbol ?? '').toLowerCase().includes(q)
      );
    });
  });

  tone(sentiment: NewsSentiment): BadgeTone {
    return SENTIMENT_TONE[sentiment];
  }
}
