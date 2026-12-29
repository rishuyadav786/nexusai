import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DemoDataService } from '../../../../core/demo/demo-data.service';
import { GlassCard } from '../../../../shared/ui/glass-card/glass-card';
import { DemoBadge } from '../../../../shared/ui/demo-badge/demo-badge';
import { Badge, BadgeTone } from '../../../../shared/ui/badge/badge';
import { AiSignal } from '../../../../core/models/models';

const SIGNAL_TONE: Record<AiSignal, BadgeTone> = {
  BUY: 'good',
  SELL: 'critical',
  HOLD: 'neutral',
  WAIT: 'warning',
};

@Component({
  selector: 'app-signals-widget',
  imports: [GlassCard, DemoBadge, Badge, RouterLink],
  templateUrl: './signals-widget.html',
  styleUrl: './signals-widget.scss',
})
export class SignalsWidget {
  private readonly demo = inject(DemoDataService);
  readonly signals = this.demo.aiSignals;

  tone(signal: AiSignal): BadgeTone {
    return SIGNAL_TONE[signal];
  }
}
