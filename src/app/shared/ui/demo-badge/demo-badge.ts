import { Component } from '@angular/core';
import { Icon } from '../icon/icon';

/**
 * Visible flag that whatever it sits next to is sample data, never to be
 * mistaken for a live feed — required until real data providers are wired in.
 */
@Component({
  selector: 'ui-demo-badge',
  imports: [Icon],
  template: `
    <span class="demo-badge">
      <ui-icon name="info" [size]="12" [strokeWidth]="2" />
      Demo data
    </span>
  `,
  styles: [
    `
      .demo-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 2px 9px;
        border-radius: var(--radius-pill);
        font-size: 10.5px;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: #ffcf6b;
        background: color-mix(in srgb, var(--status-warning) 16%, transparent);
        border: 1px solid color-mix(in srgb, var(--status-warning) 30%, transparent);
        white-space: nowrap;
      }
    `,
  ],
})
export class DemoBadge {}
