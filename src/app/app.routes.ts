import { Routes } from '@angular/router';

import { News } from './features/news/news';
import { Insights } from './features/insights/insights';
import { authGuard } from './core/guards/auth.guard';
import {
  onboardingCompletedGuard,
  onboardingIncompleteGuard,
} from './features/onboarding/guards/onboarding.guards';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'insights', component: Insights },
  { path: 'insights', component: Insights },
  //{ path: 'news', component: News },

  {
    path: 'login',
    title: 'Sign in | PocketIQ',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    title: 'Create your account | PocketIQ',
    loadComponent: () => import('./features/auth/register/register').then((m) => m.Register),
  },
  {
    path: 'onboarding',
    canActivate: [authGuard, onboardingIncompleteGuard],
    loadChildren: () =>
      import('./features/onboarding/onboarding.routes').then((m) => m.onboardingRoutes),
  },
  {
    path: 'dashboard',
    title: 'Dashboard | PocketIQ',
    canActivate: [authGuard, onboardingCompletedGuard],
    loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'statements',
    title: 'Bank statements | PocketIQ',
    canActivate: [authGuard, onboardingCompletedGuard],
    loadComponent: () => import('./features/statements/statements').then((m) => m.Statements),
  },
  {
    path: 'receipts',
    title: 'Receipt Scanner | PocketIQ',
    canActivate: [authGuard, onboardingCompletedGuard],
    loadComponent: () => import('./features/receipts/receipts').then((m) => m.Receipts),
  },
  {
    path: 'financial-records',
    title: 'Manage finances | PocketIQ',
    canActivate: [authGuard, onboardingCompletedGuard],
    loadComponent: () => import('./features/financial-records/financial-records').then((m) => m.FinancialRecords),
  },
   {
  path: 'scenarios',
  title: 'What-If Simulator | PocketIQ',
  canActivate: [authGuard, onboardingCompletedGuard],
  loadComponent: () =>
    import('./features/scenarios/scenarios').then((m) => m.Scenarios),
},
  {
    path: 'insights',
    loadComponent: () =>
    import('./features/insights/insights').then((m) => m.Insights),
  },
  {
    path: 'connection-error',
    title: 'Connection problem | PocketIQ',
    loadComponent: () =>
      import('./features/connection-error/connection-error').then((m) => m.ConnectionError),
  },
  {
    path: 'health',
    title: 'Backend status | PocketIQ',
    loadComponent: () => import('./features/health/health-status').then((m) => m.HealthStatus),
  },
  // Not '', because the router does not follow one redirect with another
  { path: '**', redirectTo: 'dashboard' },

 
];
