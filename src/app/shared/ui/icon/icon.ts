import { Component, input } from '@angular/core';

export type IconName =
  | 'grid' | 'funnel' | 'candles' | 'sparkles' | 'newspaper' | 'briefcase'
  | 'bookmark' | 'bell' | 'shield' | 'flask' | 'percent' | 'gear' | 'user'
  | 'search' | 'menu' | 'x' | 'sun' | 'moon' | 'monitor' | 'chevron-down'
  | 'chevron-right' | 'chevron-left' | 'trending-up' | 'trending-down' | 'minus'
  | 'logout' | 'mail' | 'lock' | 'eye' | 'eye-off' | 'check' | 'arrow-right'
  | 'globe' | 'plus' | 'more' | 'pie' | 'layout' | 'bot' | 'bar-chart'
  | 'pulse' | 'layers' | 'target' | 'clock' | 'home' | 'book' | 'cpu'
  | 'alert' | 'info' | 'star';

const PATHS: Record<IconName, string> = {
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  funnel: 'M4 5h16l-6.5 7.5V19l-3 1.5v-8L4 5z',
  candles: 'M7 3v5M7 8h0M7 8v10M7 8l0 0M17 6v4M17 10v8M3 8h8M3 8v6M3 14h8M14 12h6M14 12v4M14 16h6',
  sparkles: 'M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4L12 3zM5 16l.9 2.1L8 19l-2.1.9L5 22l-.9-2.1L2 19l2.1-.9L5 16zM19 14l.7 1.8L21.5 16.5l-1.8.7L19 19l-.7-1.8L16.5 16.5l1.8-.7L19 14z',
  newspaper: 'M4 5h13a2 2 0 0 1 2 2v12H6a2 2 0 0 1-2-2V5zM8 9h7M8 12h7M8 15h4',
  briefcase: 'M4 8h16v11H4zM9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M4 13h16',
  bookmark: 'M6 3h12v18l-6-4-6 4V3z',
  bell: 'M6 10a6 6 0 1 1 12 0v4l2 4H4l2-4v-4zM10 20a2 2 0 0 0 4 0',
  shield: 'M12 3l8 3v6c0 5-3.5 7.8-8 9-4.5-1.2-8-4-8-9V6l8-3z',
  flask: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8',
  percent: 'M19 5L5 19M7.5 5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM16.5 14a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 13.5a7.6 7.6 0 0 0 0-3l1.9-1.3-2-3.4-2.2.7a7.6 7.6 0 0 0-2.6-1.5L14 2.5h-4l-.5 2.5a7.6 7.6 0 0 0-2.6 1.5l-2.2-.7-2 3.4L4.6 10.5a7.6 7.6 0 0 0 0 3L2.7 14.8l2 3.4 2.2-.7c.76.66 1.63 1.17 2.6 1.5l.5 2.5h4l.5-2.5a7.6 7.6 0 0 0 2.6-1.5l2.2.7 2-3.4-1.9-1.3z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-7 8-7s8 3 8 7',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  menu: 'M4 6h16M4 12h16M4 18h16',
  x: 'M6 6l12 12M18 6L6 18',
  sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
  moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z',
  monitor: 'M3 4h18v12H3zM8 20h8M12 16v4',
  'chevron-down': 'M6 9l6 6 6-6',
  'chevron-right': 'M9 6l6 6-6 6',
  'chevron-left': 'M15 6l-6 6 6 6',
  'trending-up': 'M4 16l6-6 4 4 6-8M20 6h-5M20 6v5',
  'trending-down': 'M4 8l6 6 4-4 6 8M20 18h-5M20 18v-5',
  minus: 'M5 12h14',
  logout: 'M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4M15 16l4-4-4-4M19 12H9',
  mail: 'M4 5h16v14H4zM4 6l8 7 8-7',
  lock: 'M6 11V8a6 6 0 1 1 12 0v3M5 11h14v10H5zM12 15v3',
  eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  'eye-off': 'M3 3l18 18M10.6 10.6a2.5 2.5 0 0 0 3.4 3.4M6.3 6.5C4 8 2 12 2 12s3.5 6 10 6c1.6 0 3-.3 4.2-.8M9.9 5.1A11 11 0 0 1 12 5c6.5 0 10 7 10 7a14.6 14.6 0 0 1-3 4',
  check: 'M5 13l4 4L19 7',
  'arrow-right': 'M5 12h14M13 6l6 6-6 6',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a13 13 0 0 1 0 18 13 13 0 0 1 0-18z',
  plus: 'M12 5v14M5 12h14',
  more: 'M5 12h0M12 12h0M19 12h0',
  pie: 'M12 3a9 9 0 1 0 9 9h-9V3z',
  layout: 'M3 4h18v16H3zM9 4v16',
  bot: 'M9 3h6v3H9zM5 8h14v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8zM9 13h0M15 13h0',
  'bar-chart': 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  pulse: 'M3 12h4l2-6 4 12 2-6h6',
  layers: 'M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 8l9 5 9-5',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h0',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l4 2',
  home: 'M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-9z',
  book: 'M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4z M17 7h2v13h-6',
  cpu: 'M8 4v3M16 4v3M8 17v3M16 17v3M4 8h3M4 16h3M17 8h3M17 16h3M7 7h10v10H7z',
  alert: 'M12 3l10 18H2L12 3zM12 10v4M12 17h0',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 8h0M11 11h2v6h-2z',
  star: 'M12 3l2.6 5.7 6.2.6-4.7 4.2 1.4 6.1L12 16.8l-5.5 2.8 1.4-6.1-4.7-4.2 6.2-.6L12 3z',
};

@Component({
  selector: 'ui-icon',
  template: `
    <svg
      [attr.width]="size()"
      [attr.height]="size()"
      viewBox="0 0 24 24"
      fill="none"
      [attr.stroke-width]="strokeWidth()"
      stroke="currentColor"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path [attr.d]="path()" />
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
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input<number>(20);
  readonly strokeWidth = input<number>(1.8);

  path(): string {
    return PATHS[this.name()];
  }
}
