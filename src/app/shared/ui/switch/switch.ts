import { Component, input, output } from '@angular/core';

@Component({
  selector: 'ui-switch',
  template: `
    <button
      type="button"
      class="ui-switch"
      role="switch"
      [attr.aria-checked]="checked()"
      [class.ui-switch--on]="checked()"
      (click)="toggle()"
    >
      <span class="ui-switch__thumb"></span>
    </button>
  `,
  styles: [
    `
      .ui-switch {
        width: 42px;
        height: 25px;
        border-radius: var(--radius-pill);
        background: var(--surface-3);
        border: 1px solid var(--border-hairline);
        position: relative;
        cursor: pointer;
        transition: background var(--dur-base) var(--ease-out);
        flex-shrink: 0;
      }
      .ui-switch--on {
        background: linear-gradient(135deg, var(--accent-400), var(--accent-600));
        border-color: transparent;
      }
      .ui-switch__thumb {
        position: absolute;
        top: 2px;
        left: 2px;
        width: 19px;
        height: 19px;
        border-radius: 50%;
        background: #fff;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
        transition: transform var(--dur-base) var(--ease-spring);
      }
      .ui-switch--on .ui-switch__thumb {
        transform: translateX(17px);
      }
    `,
  ],
})
export class Switch {
  readonly checked = input<boolean>(false);
  readonly checkedChange = output<boolean>();

  toggle(): void {
    this.checkedChange.emit(!this.checked());
  }
}
