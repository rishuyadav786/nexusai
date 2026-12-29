import { Component, input } from '@angular/core';

@Component({
  selector: 'ui-skeleton',
  template: ``,
  host: {
    '[style.width]': 'width()',
    '[style.height]': 'height()',
  },
  styles: [
    `
      :host {
        display: block;
        border-radius: var(--radius-xs);
        background: linear-gradient(
          90deg,
          var(--surface-1) 25%,
          var(--surface-3) 37%,
          var(--surface-1) 63%
        );
        background-size: 400% 100%;
        animation: shimmer 1.6s ease-in-out infinite;
      }
    `,
  ],
})
export class Skeleton {
  readonly width = input<string>('100%');
  readonly height = input<string>('16px');
}
