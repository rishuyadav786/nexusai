import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { guestGuard } from './core/auth/guest.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/landing/landing').then((m) => m.Landing),
  },
  {
    path: '',
    canActivate: [guestGuard],
    loadComponent: () => import('./layout/auth-layout/auth-layout').then((m) => m.AuthLayout),
    children: [
      { path: 'login', loadComponent: () => import('./features/auth/login/login').then((m) => m.Login) },
      { path: 'signup', loadComponent: () => import('./features/auth/signup/signup').then((m) => m.Signup) },
      {
        path: 'forgot-password',
        loadComponent: () => import('./features/auth/forgot-password/forgot-password').then((m) => m.ForgotPassword),
      },
    ],
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell/app-shell').then((m) => m.AppShell),
    children: [
      { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard) },
      { path: 'settings', loadComponent: () => import('./features/settings/settings').then((m) => m.Settings) },
      {
        path: 'screener',
        loadComponent: () => import('./features/screener/screener').then((m) => m.Screener),
      },
      {
        path: 'charts',
        loadComponent: () => import('./features/charts/charts').then((m) => m.Charts),
      },
      {
        path: 'fundamentals',
        loadComponent: () => import('./features/fundamentals/fundamentals').then((m) => m.Fundamentals),
      },
      {
        path: 'news',
        loadComponent: () => import('./features/news/news').then((m) => m.News),
      },
      {
        path: 'ai-assistant',
        loadComponent: () => import('./features/ai-assistant/ai-assistant').then((m) => m.AiAssistant),
      },
      {
        path: 'portfolio',
        loadComponent: () => import('./features/portfolio/portfolio').then((m) => m.Portfolio),
      },
      {
        path: 'watchlists',
        loadComponent: () => import('./features/watchlists/watchlists').then((m) => m.Watchlists),
      },
      {
        path: 'alerts',
        loadComponent: () => import('./features/alerts/alerts').then((m) => m.Alerts),
      },
      {
        path: 'strategy-lab',
        loadComponent: () => import('./features/strategy-lab/strategy-lab').then((m) => m.StrategyLab),
      },
      {
        path: 'options',
        loadComponent: () => import('./features/options/options').then((m) => m.Options),
      },
      {
        path: 'risk',
        loadComponent: () => import('./features/risk/risk').then((m) => m.Risk),
      },
      {
        path: 'heatmaps',
        loadComponent: () => import('./features/heatmaps/heatmaps').then((m) => m.Heatmaps),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
