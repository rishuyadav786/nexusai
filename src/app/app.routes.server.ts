import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Public marketing/auth pages: no backend calls, safe to prerender for SEO/perf.
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'login', renderMode: RenderMode.Prerender },
  { path: 'signup', renderMode: RenderMode.Prerender },
  { path: 'forgot-password', renderMode: RenderMode.Prerender },
  // Everything behind the authenticated shell fetches from the Node backend
  // (not running at build time) and depends on a per-browser session —
  // render client-side only, no SSR/prerender attempt.
  { path: '**', renderMode: RenderMode.Client },
];
