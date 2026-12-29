import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

const COLLAPSED_KEY = 'nexus.sidebar-collapsed';
const MOBILE_BREAKPOINT = 1024;

@Injectable({ providedIn: 'root' })
export class LayoutService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly sidebarCollapsed = signal<boolean>(this.readStored());
  readonly isMobile = signal<boolean>(false);
  readonly mobileMenuOpen = signal<boolean>(false);

  constructor() {
    if (this.isBrowser) {
      this.updateIsMobile();
      window.addEventListener('resize', () => this.updateIsMobile());
    }
  }

  toggleSidebar(): void {
    const next = !this.sidebarCollapsed();
    this.sidebarCollapsed.set(next);
    this.writeStored(next);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.set(!this.mobileMenuOpen());
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  private updateIsMobile(): void {
    this.isMobile.set(window.innerWidth < MOBILE_BREAKPOINT);
  }

  private readStored(): boolean {
    if (!this.isBrowser) return false;
    try {
      return localStorage.getItem(COLLAPSED_KEY) === '1';
    } catch {
      return false;
    }
  }

  private writeStored(value: boolean): void {
    if (!this.isBrowser) return;
    try {
      localStorage.setItem(COLLAPSED_KEY, value ? '1' : '0');
    } catch {
      /* ignore */
    }
  }
}
