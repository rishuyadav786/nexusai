import { Component, computed, input } from '@angular/core';
import { AllocationSlice } from '../../../core/models/models';

interface Arc {
  color: string;
  dash: string;
  offset: number;
  label: string;
  value: number;
  pct: number;
}

const COLORS = ['var(--cat-1)', 'var(--cat-2)', 'var(--cat-3)', 'var(--cat-4)'];
const RADIUS = 40;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

@Component({
  selector: 'ui-donut',
  template: `
    <div class="ui-donut">
      <svg viewBox="0 0 100 100" class="ui-donut__chart" role="img" [attr.aria-label]="ariaLabel()">
        <circle cx="50" cy="50" [attr.r]="radius" fill="none" [attr.stroke]="trackColor()" stroke-width="12" />
        @for (arc of arcs(); track arc.label) {
          <circle
            cx="50"
            cy="50"
            [attr.r]="radius"
            fill="none"
            [attr.stroke]="arc.color"
            stroke-width="12"
            [attr.stroke-dasharray]="arc.dash"
            [attr.stroke-dashoffset]="arc.offset"
            stroke-linecap="butt"
            transform="rotate(-90 50 50)"
          />
        }
      </svg>
      <ul class="ui-donut__legend">
        @for (arc of arcs(); track arc.label) {
          <li>
            <span class="ui-donut__swatch" [style.background]="arc.color"></span>
            <span class="ui-donut__label">{{ arc.label }}</span>
            <span class="ui-donut__value tabular">{{ arc.pct }}%</span>
          </li>
        }
      </ul>
    </div>
  `,
  styles: [
    `
      .ui-donut {
        display: flex;
        align-items: center;
        gap: var(--space-5);
      }
      .ui-donut__chart {
        width: 108px;
        height: 108px;
        flex-shrink: 0;
      }
      .ui-donut__legend {
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
        flex: 1;
      }
      .ui-donut__legend li {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        font-size: 13px;
      }
      .ui-donut__swatch {
        width: 9px;
        height: 9px;
        border-radius: 3px;
        flex-shrink: 0;
      }
      .ui-donut__label {
        color: var(--text-secondary);
        flex: 1;
      }
      .ui-donut__value {
        color: var(--text-primary);
        font-weight: 600;
      }
    `,
  ],
})
export class Donut {
  readonly data = input.required<AllocationSlice[]>();
  readonly radius = RADIUS;

  ariaLabel(): string {
    return this.data().map((d) => `${d.label} ${d.value}%`).join(', ');
  }

  readonly arcs = computed<Arc[]>(() => {
    const slices = this.data();
    const total = slices.reduce((sum, s) => sum + s.value, 0) || 1;
    let cumulative = 0;
    return slices.slice(0, 4).map((s, i) => {
      const pct = Math.round((s.value / total) * 100);
      const length = (s.value / total) * CIRCUMFERENCE;
      const gap = CIRCUMFERENCE - length;
      const offset = -((cumulative / total) * CIRCUMFERENCE);
      cumulative += s.value;
      return {
        color: COLORS[i % COLORS.length],
        dash: `${length} ${gap}`,
        offset,
        label: s.label,
        value: s.value,
        pct,
      };
    });
  });

  trackColor(): string {
    return 'var(--surface-3)';
  }
}
