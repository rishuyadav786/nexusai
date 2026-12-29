import { Component, input } from '@angular/core';
import { Icon, IconName } from '../icon/icon';

@Component({
  selector: 'ui-empty-state',
  imports: [Icon],
  template: `
    <div class="ui-empty">
      <div class="ui-empty__icon">
        <ui-icon [name]="icon()" [size]="26" [strokeWidth]="1.6" />
      </div>
      <h3>{{ title() }}</h3>
      @if (description()) {
        <p>{{ description() }}</p>
      }
      <ng-content />
    </div>
  `,
  styles: [
    `
      .ui-empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        padding: var(--space-8) var(--space-5);
        gap: var(--space-2);
      }
      .ui-empty__icon {
        width: 56px;
        height: 56px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--radius-lg);
        background: var(--surface-2);
        color: var(--accent-400);
        margin-bottom: var(--space-2);
      }
      .ui-empty h3 {
        font-size: 16px;
        font-weight: 600;
      }
      .ui-empty p {
        max-width: 360px;
        font-size: 13.5px;
        color: var(--text-tertiary);
      }
    `,
  ],
})
export class EmptyState {
  readonly icon = input<IconName>('layers');
  readonly title = input.required<string>();
  readonly description = input<string>();
}
