import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'ui-avatar',
  template: `
    <div class="ui-avatar" [style.width.px]="size()" [style.height.px]="size()">
      {{ initials() }}
    </div>
  `,
  styles: [
    `
      .ui-avatar {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        background: linear-gradient(135deg, var(--accent-400), var(--accent-secondary));
        color: var(--text-on-accent);
        font-weight: 700;
        font-size: 13px;
        flex-shrink: 0;
      }
    `,
  ],
})
export class Avatar {
  readonly name = input<string>('');
  readonly size = input<number>(36);

  readonly initials = computed(() => {
    const parts = this.name().trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  });
}
