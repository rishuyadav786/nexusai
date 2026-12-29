import { Component, input } from '@angular/core';

@Component({
  selector: 'ui-glass-card',
  template: `
    @if (title()) {
      <header class="ui-card__header">
        <div class="ui-card__heading">
          @if (title()) {
            <h3>{{ title() }}</h3>
          }
          @if (subtitle()) {
            <p>{{ subtitle() }}</p>
          }
        </div>
        <ng-content select="[card-actions]" />
      </header>
    }
    <div class="ui-card__body">
      <ng-content />
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        border-radius: var(--radius-lg);
        background: var(--surface-1);
        border: 1px solid var(--border-hairline);
        backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-sat));
        -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-sat));
        box-shadow: var(--shadow-glass);
        padding: var(--space-5);
      }

      .ui-card__header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--space-3);
        margin-bottom: var(--space-4);
      }

      .ui-card__heading h3 {
        font-size: 15px;
        font-weight: 600;
        color: var(--text-primary);
      }

      .ui-card__heading p {
        margin-top: 2px;
        font-size: 12.5px;
        color: var(--text-tertiary);
      }
    `,
  ],
})
export class GlassCard {
  readonly title = input<string>();
  readonly subtitle = input<string>();
}
