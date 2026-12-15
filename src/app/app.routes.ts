import { Routes } from '@angular/router';

import { adminGuard } from './core/guards/admin.guard';
import { Home } from './pages/home/home';

export const routes: Routes = [
  { path: '', component: Home, title: 'SafeSurf AI' },
  {
    path: 'result/:id',
    loadComponent: () => import('./pages/result/result').then(m => m.Result),
    title: 'Scan result | SafeSurf AI',
  },
  {
    path: 'history',
    loadComponent: () => import('./pages/history/history').then(m => m.History),
    title: 'History | SafeSurf AI',
  },
  {
    path: 'how-it-works',
    loadComponent: () => import('./pages/about/about').then(m => m.About),
    title: 'How it works | SafeSurf AI',
  },
  {
    path: 'admin/login',
    loadComponent: () => import('./pages/admin/login/admin-login').then(m => m.AdminLogin),
    title: 'Admin login | SafeSurf AI',
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/admin/dashboard/dashboard').then(m => m.Dashboard),
    title: 'Admin panel | SafeSurf AI',
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then(m => m.NotFound),
    title: 'Page not found | SafeSurf AI',
  },
];
