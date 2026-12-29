import { Injectable, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type ThemeMode = 'dark' | 'light' | 'system';
export type AccentColor = 'cyan' | 'blue' | 'violet' | 'emerald' | 'amber';

const MODE_KEY = 'nexus.theme-mode';
const ACCENT_KEY = 'nexus.accent';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly mode = signal<ThemeMode>(this.readStored(MODE_KEY, 'dark'));
  readonly accent = signal<AccentColor>(this.readStored(ACCENT_KEY, 'cyan'));

  /** Resolves 'system' down to the OS preference; recomputed on OS changes. */
  readonly systemPrefersDark = signal<boolean>(this.detectSystemDark());

  readonly resolvedMode = (): 'dark' | 'light' => {
    const mode = this.mode();
    if (mode === 'system') {
      return this.systemPrefersDark() ? 'dark' : 'light';
    }
    return mode;
  };

  readonly accentOptions: { id: AccentColor; label: string; hex: string }[] = [
    { id: 'cyan', label: 'Cyan', hex: '#22d3ee' },
    { id: 'blue', label: 'Blue', hex: '#60a5fa' },
    { id: 'violet', label: 'Violet', hex: '#a78bfa' },
    { id: 'emerald', label: 'Emerald', hex: '#34d399' },
    { id: 'amber', label: 'Amber', hex: '#fbbf24' },
  ];

  constructor() {
    if (this.isBrowser) {
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      media.addEventListener('change', (e) => this.systemPrefersDark.set(e.matches));
    }

    effect(() => {
      const mode = this.resolvedMode();
      const accent = this.accent();
      this.applyToDocument(mode, accent);
    });
  }

  setMode(mode: ThemeMode): void {
    this.mode.set(mode);
    this.writeStored(MODE_KEY, mode);
  }

  setAccent(accent: AccentColor): void {
    this.accent.set(accent);
    this.writeStored(ACCENT_KEY, accent);
  }

  private applyToDocument(mode: 'dark' | 'light', accent: AccentColor): void {
    if (!this.isBrowser) return;
    const root = document.documentElement;
    root.setAttribute('data-theme', mode);
    root.setAttribute('data-accent', accent);
    root.style.colorScheme = mode;
  }

  private detectSystemDark(): boolean {
    if (!this.isBrowser) return true;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  private readStored<T extends string>(key: string, fallback: T): T {
    if (!this.isBrowser) return fallback;
    try {
      return (localStorage.getItem(key) as T) || fallback;
    } catch {
      return fallback;
    }
  }

  private writeStored(key: string, value: string): void {
    if (!this.isBrowser) return;
    try {
      localStorage.setItem(key, value);
    } catch {
      /* storage unavailable (private mode, quota) — theme just won't persist */
    }
  }
}
