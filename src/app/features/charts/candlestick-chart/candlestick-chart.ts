import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { Candle } from '../../../core/models/api-models';

interface Bar {
  x: number;
  wickTop: number;
  wickBottom: number;
  bodyX: number;
  bodyY: number;
  bodyWidth: number;
  bodyHeight: number;
  color: string;
}

interface VolumeBar {
  x: number;
  width: number;
  y: number;
  height: number;
  color: string;
}

const VIEW_WIDTH = 1000;
const PRICE_HEIGHT = 320;
const VOLUME_HEIGHT = 70;
const GAP = 10;

@Component({
  selector: 'app-candlestick-chart',
  template: `
    <div class="candle-chart">
      <div class="candle-chart__axis">
        <span>{{ maxPrice() | number: '1.2-2' }}</span>
        <span>{{ minPrice() | number: '1.2-2' }}</span>
      </div>
      <svg [attr.viewBox]="'0 0 ' + viewWidth + ' ' + totalHeight" preserveAspectRatio="none" class="candle-chart__svg">
        @for (b of bars(); track $index) {
          <line [attr.x1]="b.x" [attr.x2]="b.x" [attr.y1]="b.wickTop" [attr.y2]="b.wickBottom" [attr.stroke]="b.color" stroke-width="1.4" />
          <rect [attr.x]="b.bodyX" [attr.y]="b.bodyY" [attr.width]="b.bodyWidth" [attr.height]="b.bodyHeight" [attr.fill]="b.color" />
        }
        @for (v of volumeBars(); track $index) {
          <rect [attr.x]="v.x" [attr.y]="v.y" [attr.width]="v.width" [attr.height]="v.height" [attr.fill]="v.color" opacity="0.55" />
        }
        <line x1="0" [attr.x2]="viewWidth" [attr.y1]="priceHeight" [attr.y2]="priceHeight" stroke="var(--border-hairline)" stroke-width="1" />
      </svg>
    </div>
  `,
  styles: [
    `
      .candle-chart {
        display: flex;
        gap: var(--space-2);
      }
      .candle-chart__axis {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        font-size: 11px;
        color: var(--text-tertiary);
        padding: 2px 0;
        text-align: right;
        min-width: 56px;
      }
      .candle-chart__svg {
        flex: 1;
        width: 100%;
        height: 390px;
      }
    `,
  ],
  imports: [DecimalPipe],
})
export class CandlestickChart {
  readonly data = input.required<Candle[]>();

  readonly viewWidth = VIEW_WIDTH;
  readonly priceHeight = PRICE_HEIGHT;
  readonly totalHeight = PRICE_HEIGHT + GAP + VOLUME_HEIGHT;

  readonly minPrice = computed(() => Math.min(...this.data().map((c) => c.low), Infinity));
  readonly maxPrice = computed(() => Math.max(...this.data().map((c) => c.high), -Infinity));

  readonly bars = computed<Bar[]>(() => {
    const d = this.data();
    if (d.length === 0) return [];
    const min = this.minPrice();
    const max = this.maxPrice();
    const range = max - min || 1;
    const slot = this.viewWidth / d.length;
    const bodyWidth = Math.max(1.5, slot * 0.6);
    const toY = (price: number) => this.priceHeight - ((price - min) / range) * (this.priceHeight - 16) - 8;

    return d.map((c, i) => {
      const x = i * slot + slot / 2;
      const openY = toY(c.open);
      const closeY = toY(c.close);
      const up = c.close >= c.open;
      return {
        x,
        wickTop: toY(c.high),
        wickBottom: toY(c.low),
        bodyX: x - bodyWidth / 2,
        bodyY: Math.min(openY, closeY),
        bodyWidth,
        bodyHeight: Math.max(1.5, Math.abs(closeY - openY)),
        color: up ? 'var(--gain)' : 'var(--loss)',
      };
    });
  });

  readonly volumeBars = computed<VolumeBar[]>(() => {
    const d = this.data();
    if (d.length === 0) return [];
    const maxVolume = Math.max(...d.map((c) => c.volume), 1);
    const slot = this.viewWidth / d.length;
    const width = Math.max(1.5, slot * 0.6);
    const top = this.priceHeight + GAP;

    return d.map((c, i) => {
      const x = i * slot + slot / 2 - width / 2;
      const height = Math.max(1, (c.volume / maxVolume) * VOLUME_HEIGHT);
      return {
        x,
        width,
        y: top + (VOLUME_HEIGHT - height),
        height,
        color: c.close >= c.open ? 'var(--gain)' : 'var(--loss)',
      };
    });
  });
}
