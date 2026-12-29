import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'ui-sparkline',
  template: `
    <svg [attr.viewBox]="'0 0 ' + viewWidth + ' ' + viewHeight" preserveAspectRatio="none" [style.width.px]="width()" [style.height.px]="height()">
      <polyline [attr.points]="points()" fill="none" [attr.stroke]="strokeColor()" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      <polygon [attr.points]="fillPoints()" [attr.fill]="strokeColor()" opacity="0.12" />
    </svg>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        line-height: 0;
      }
    `,
  ],
})
export class Sparkline {
  readonly data = input.required<number[]>();
  readonly width = input<number>(72);
  readonly height = input<number>(28);
  readonly tone = input<'auto' | 'good' | 'critical' | 'neutral'>('auto');

  readonly viewWidth = 100;
  readonly viewHeight = 36;

  private readonly normalized = computed(() => {
    const d = this.data();
    if (d.length === 0) return [] as { x: number; y: number }[];
    const min = Math.min(...d);
    const max = Math.max(...d);
    const range = max - min || 1;
    const stepX = this.viewWidth / (d.length - 1 || 1);
    return d.map((v, i) => ({
      x: i * stepX,
      y: this.viewHeight - ((v - min) / range) * (this.viewHeight - 4) - 2,
    }));
  });

  points(): string {
    return this.normalized()
      .map((p) => `${p.x},${p.y}`)
      .join(' ');
  }

  fillPoints(): string {
    const pts = this.normalized();
    if (pts.length === 0) return '';
    const body = pts.map((p) => `${p.x},${p.y}`).join(' ');
    return `0,${this.viewHeight} ${body} ${this.viewWidth},${this.viewHeight}`;
  }

  strokeColor(): string {
    const tone = this.tone();
    if (tone === 'good') return 'var(--gain)';
    if (tone === 'critical') return 'var(--loss)';
    if (tone === 'neutral') return 'var(--text-tertiary)';
    const d = this.data();
    if (d.length < 2) return 'var(--text-tertiary)';
    return d[d.length - 1] >= d[0] ? 'var(--gain)' : 'var(--loss)';
  }
}
