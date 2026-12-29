import { Component } from '@angular/core';
import { Icon } from '../icon/icon';

/**
 * Visible flag that whatever it sits next to is real data fetched from a
 * live market data provider, not sample/demo data.
 */
@Component({
  selector: 'ui-live-badge',
  imports: [Icon],
  template: `
    <span class="live-badge">
      <ui-icon name="pulse" [size]="12" [strokeWidth]="2" />
      Live data
    </span>
  `,
  styles: [
    `
      .live-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 2px 9px;
        border-radius: var(--radius-pill);
        font-size: 10.5px;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--gain);
        background: color-mix(in srgb, var(--gain) 16%, transparent);
        border: 1px solid color-mix(in srgb, var(--gain) 30%, transparent);
        white-space: nowrap;
      }
    `,
  ],
})
export class LiveBadge {}
