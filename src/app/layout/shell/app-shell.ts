import { Component, PLATFORM_ID, effect, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { LayoutService } from '../../core/layout/layout.service';
import { BottomNav } from '../bottom-nav/bottom-nav';
import { MobileDrawer } from '../mobile-drawer/mobile-drawer';
import { Sidebar } from '../sidebar/sidebar';
import { Topbar } from '../topbar/topbar';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, Sidebar, Topbar, BottomNav, MobileDrawer],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.scss',
})
export class AppShell {
  readonly layout = inject(LayoutService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  constructor() {
    // Safety net for logout / a 401 mid-session: authGuard already confirmed
    // the session before this route activated, but it can't react to a later
    // change, so redirect if the session drops while this shell is mounted.
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      effect(() => {
        if (!this.auth.isAuthenticated()) {
          this.router.navigate(['/login']);
        }
      });
    }
  }
}
