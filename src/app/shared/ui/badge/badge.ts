import { Component, input } from '@angular/core';

export type BadgeTone = 'good' | 'warning' | 'critical' | 'neutral' | 'accent';

@Component({
  selector: 'ui-badge',
  template: `
    <span class="ui-badge" [class]="'ui-badge--' + tone()">
      <ng-content />
    </span>
  `,
  styles: [
    `
      .ui-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 3px 10px;
        border-radius: var(--radius-pill);
        font-size: 11.5px;
        font-weight: 700;
        letter-spacing: 0.02em;
        text-transform: uppercase;
        line-height: 1.6;
        white-space: nowrap;
      }

      .ui-badge--good {
        color: var(--gain);
        background: color-mix(in srgb, var(--status-good) 16%, transparent);
      }
      .ui-badge--warning {
        color: #ffcf6b;
        background: color-mix(in srgb, var(--status-warning) 20%, transparent);
      }
      .ui-badge--critical {
        color: var(--loss);
        background: color-mix(in srgb, var(--status-critical) 16%, transparent);
      }
      .ui-badge--neutral {
        color: var(--text-secondary);
        background: var(--surface-2);
      }
      .ui-badge--accent {
        color: var(--accent-400);
        background: color-mix(in srgb, var(--accent-500) 16%, transparent);
      }
    `,
  ],
})
export class Badge {
  readonly tone = input<BadgeTone>('neutral');
}
