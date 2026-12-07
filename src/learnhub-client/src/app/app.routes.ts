import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { noAuthGuard } from './core/guards/no-auth-guard';
import { AuthLayout } from './layouts/auth-layout/auth-layout';
import { roleGuard } from './core/guards/role-guard';

export const routes: Routes = [
  // Authentication pages
  {
    path: '',
    component: AuthLayout,
    canActivate: [noAuthGuard],
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
      },
      {
        path: 'set-password',
        canActivate: [noAuthGuard],

        loadComponent: () =>
          import('./features/auth/set-password/set-password').then((m) => m.SetPassword),
      },
      {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register').then((m) => m.Register),
      },
    ],
  },

  // Dashboard pages (shared layout)
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layouts/dashboard-layout/dashboard-layout').then((m) => m.DashboardLayout),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'profile',
        loadComponent: () => import('./features/profile/profile').then((m) => m.Profile),
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'admins',
        canActivate: [roleGuard],
        data: { roles: ['SUPERADMIN'] },
        loadComponent: () => import('./features/admins/admins').then((m) => m.Admins),
      },
      {
        path: 'instructors',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'SUPERADMIN'] },
        loadComponent: () =>
          import('./features/instructors/instructors').then((m) => m.Instructors),
      },
      {
        path: 'students',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'SUPERADMIN'] },
        loadComponent: () => import('./features/students/students').then((m) => m.Students),
      },
      {
        path: 'unauthorized',
        loadComponent: () =>
          import('./features/errors/unauthorized/unauthorized').then((m) => m.Unauthorized),
      },
    ],
  },

  // Unknown routes
  {
    path: '**',
    loadComponent: () => import('./features/errors/not-found/not-found').then((m) => m.NotFound),
  },
];
