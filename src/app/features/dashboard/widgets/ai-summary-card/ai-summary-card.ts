import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { AiApi } from '../../../../core/api/ai-api.service';
import { GlassCard } from '../../../../shared/ui/glass-card/glass-card';
import { DemoBadge } from '../../../../shared/ui/demo-badge/demo-badge';
import { LiveBadge } from '../../../../shared/ui/live-badge/live-badge';
import { Icon } from '../../../../shared/ui/icon/icon';

@Component({
  selector: 'app-ai-summary-card',
  imports: [GlassCard, DemoBadge, LiveBadge, Icon],
  templateUrl: './ai-summary-card.html',
  styleUrl: './ai-summary-card.scss',
})
export class AiSummaryCard {
  private readonly aiApi = inject(AiApi);

  readonly summary = signal<string | null>(null);
  readonly loading = signal(true);
  readonly unavailable = signal(false);
  readonly isLive = signal(false);

  constructor() {
    this.aiApi.marketSummary().subscribe({
      next: (res) => {
        this.summary.set(res.summary);
        this.isLive.set(res.liveMarketData);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.unavailable.set(err instanceof HttpErrorResponse && err.status === 503);
      },
    });
  }
}
