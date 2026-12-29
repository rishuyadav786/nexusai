import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { GlassCard } from '../../shared/ui/glass-card/glass-card';
import { EmptyState } from '../../shared/ui/empty-state/empty-state';
import { IconName } from '../../shared/ui/icon/icon';

interface ComingSoonData {
  title: string;
  description: string;
  icon: IconName;
  phase: string;
}

@Component({
  selector: 'app-coming-soon',
  imports: [GlassCard, EmptyState],
  template: `
    <ui-glass-card class="coming-soon-card">
      <ui-empty-state [icon]="data()!.icon" [title]="data()!.title" [description]="data()!.description">
        <span class="coming-soon-phase">{{ data()!.phase }}</span>
      </ui-empty-state>
    </ui-glass-card>
  `,
  styles: [
    `
      .coming-soon-card {
        max-width: 560px;
        margin: var(--space-8) auto;
      }
      .coming-soon-phase {
        display: inline-block;
        margin-top: var(--space-3);
        padding: 4px 12px;
        border-radius: var(--radius-pill);
        background: var(--surface-2);
        color: var(--text-secondary);
        font-size: 11.5px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
    `,
  ],
})
export class ComingSoon {
  private readonly route = inject(ActivatedRoute);

  readonly data = toSignal(this.route.data.pipe(map((d) => d as ComingSoonData)));
}
