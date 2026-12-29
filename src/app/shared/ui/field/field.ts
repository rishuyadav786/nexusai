import { Component, input } from '@angular/core';

@Component({
  selector: 'ui-field',
  template: `
    <label class="ui-field">
      <span class="ui-field__label">{{ label() }}</span>
      <div class="ui-field__control" [class.ui-field__control--error]="!!error()">
        <ng-content />
      </div>
      @if (error()) {
        <span class="ui-field__error">{{ error() }}</span>
      } @else if (hint()) {
        <span class="ui-field__hint">{{ hint() }}</span>
      }
    </label>
  `,
  styles: [
    `
      .ui-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ui-field__label {
        font-size: 12.5px;
        font-weight: 600;
        color: var(--text-secondary);
      }
      .ui-field__control {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 0 14px;
        height: 44px;
        border-radius: var(--radius-sm);
        background: var(--surface-2);
        border: 1px solid var(--border-hairline);
        color: var(--text-tertiary);
        transition: border-color var(--dur-fast), box-shadow var(--dur-fast);

        &:has(input:focus),
        &:has(select:focus) {
          border-color: var(--accent-500);
          box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent-500) 18%, transparent);
        }

        ::ng-deep input,
        ::ng-deep select {
          flex: 1;
          min-width: 0;
          height: 100%;
          background: transparent;
          border: none;
          outline: none;
          color: var(--text-primary);
          font-size: 14px;
          font-family: var(--font-sans);
          appearance: none;

          &::placeholder {
            color: var(--text-tertiary);
          }
        }

        ::ng-deep select option {
          background: var(--surface-2);
          color: var(--text-primary);
        }
      }
      .ui-field__control--error {
        border-color: color-mix(in srgb, var(--status-critical) 55%, transparent);
      }
      .ui-field__error {
        font-size: 12px;
        color: var(--loss);
      }
      .ui-field__hint {
        font-size: 12px;
        color: var(--text-tertiary);
      }
    `,
  ],
})
export class Field {
  readonly label = input<string>('');
  readonly error = input<string | null>(null);
  readonly hint = input<string>('');
}
