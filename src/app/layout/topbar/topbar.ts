import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, map, switchMap } from 'rxjs/operators';
import { AuthService } from '../../core/auth/auth.service';
import { LayoutService } from '../../core/layout/layout.service';
import { ThemeService } from '../../core/theme/theme.service';
import { MarketApi } from '../../core/api/market-api.service';
import { StockSearchResult } from '../../core/models/models';
import { Avatar } from '../../shared/ui/avatar/avatar';
import { Icon } from '../../shared/ui/icon/icon';

@Component({
  selector: 'app-topbar',
  imports: [RouterLink, Icon, Avatar, DecimalPipe],
  templateUrl: './topbar.html',
  styleUrl: './topbar.scss',
})
export class Topbar {
  readonly layout = inject(LayoutService);
  readonly theme = inject(ThemeService);
  readonly auth = inject(AuthService);
  private readonly marketApi = inject(MarketApi);
  private readonly router = inject(Router);

  readonly menuOpen = signal(false);

  readonly query = signal('');
  readonly searchFocused = signal(false);
  readonly searching = signal(false);

  readonly results = toSignal(
    toObservable(this.query).pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap((q) => {
        const trimmed = q.trim();
        if (trimmed.length < 1) return of<StockSearchResult[]>([]);
        this.searching.set(true);
        return this.marketApi.search(trimmed).pipe(
          map((res) => res.results),
          catchError(() => of<StockSearchResult[]>([])),
        );
      }),
    ),
    { initialValue: [] as StockSearchResult[] },
  );

  readonly showDropdown = signal(false);

  onQueryInput(value: string): void {
    this.query.set(value);
    this.searching.set(false);
    this.showDropdown.set(value.trim().length > 0);
  }

  selectResult(result: StockSearchResult): void {
    this.showDropdown.set(false);
    this.query.set('');
    this.router.navigate(['/fundamentals'], {
      queryParams: { symbol: result.symbol, name: result.name, source: result.source },
    });
  }

  toggleMenu(): void {
    this.menuOpen.set(!this.menuOpen());
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  onDocClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.topbar__profile')) {
      this.closeMenu();
    }
    if (!target.closest('.topbar__search')) {
      this.showDropdown.set(false);
    }
  }

  cycleTheme(): void {
    const order: Array<'dark' | 'light' | 'system'> = ['dark', 'light', 'system'];
    const next = order[(order.indexOf(this.theme.mode()) + 1) % order.length];
    this.theme.setMode(next);
  }

  logout(): void {
    this.closeMenu();
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
