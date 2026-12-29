import { Component, input, output } from '@angular/core';

export interface SegmentedOption {
  value: string;
  label: string;
}

@Component({
  selector: 'ui-segmented',
  template: `
    <div class="ui-segmented" role="tablist">
      @for (opt of options(); track opt.value) {
        <button
          type="button"
          role="tab"
          class="ui-segmented__item"
          [class.ui-segmented__item--active]="opt.value === value()"
          [attr.aria-selected]="opt.value === value()"
          (click)="valueChange.emit(opt.value)"
        >
          {{ opt.label }}
        </button>
      }
    </div>
  `,
  styles: [
    `
      .ui-segmented {
        display: inline-flex;
        padding: 3px;
        gap: 2px;
        background: var(--surface-2);
        border: 1px solid var(--border-hairline);
        border-radius: var(--radius-sm);
      }
      .ui-segmented__item {
        padding: 7px 14px;
        border-radius: calc(var(--radius-sm) - 4px);
        font-size: 13px;
        font-weight: 600;
        color: var(--text-secondary);
        background: transparent;
        border: none;
        cursor: pointer;
        transition: background var(--dur-fast), color var(--dur-fast);
        white-space: nowrap;
      }
      .ui-segmented__item:hover {
        color: var(--text-primary);
      }
      .ui-segmented__item--active {
        background: var(--surface-3);
        color: var(--text-primary);
        box-shadow: 0 1px 0 rgba(255, 255, 255, 0.06) inset;
      }
    `,
  ],
})
export class Segmented {
  readonly options = input.required<SegmentedOption[]>();
  readonly value = input<string>('');
  readonly valueChange = output<string>();
}
