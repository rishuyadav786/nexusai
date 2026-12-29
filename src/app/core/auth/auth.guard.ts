import { PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * The JWT lives in localStorage, which the server can't see. During SSR we
 * let the route render rather than force a false "logged out" redirect.
 * In the browser, wait for AuthService's initial /auth/me check (if a token
 * is present) to settle before deciding, so a page refresh with a valid
 * session doesn't briefly look logged out and bounce to /login.
 */
export const authGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  if (!isBrowser) return true;

  await auth.whenReady();

  if (auth.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
