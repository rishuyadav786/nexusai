import { Component, inject } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { LayoutService } from '../../core/layout/layout.service';
import { AccentColor, ThemeMode, ThemeService } from '../../core/theme/theme.service';
import { Avatar } from '../../shared/ui/avatar/avatar';
import { GlassCard } from '../../shared/ui/glass-card/glass-card';
import { Segmented, SegmentedOption } from '../../shared/ui/segmented/segmented';
import { Switch } from '../../shared/ui/switch/switch';

@Component({
  selector: 'app-settings',
  imports: [GlassCard, Segmented, Switch, Avatar],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings {
  readonly theme = inject(ThemeService);
  readonly layout = inject(LayoutService);
  readonly auth = inject(AuthService);

  readonly themeOptions: SegmentedOption[] = [
    { value: 'dark', label: 'Dark' },
    { value: 'light', label: 'Light' },
    { value: 'system', label: 'System' },
  ];

  setMode(mode: string): void {
    this.theme.setMode(mode as ThemeMode);
  }

  setAccent(accent: AccentColor): void {
    this.theme.setAccent(accent);
  }
}
