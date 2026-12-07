import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { catchError, map, of, startWith } from 'rxjs';

import { SuperadminDashboard } from './superadmin-dashboard/superadmin-dashboard';
import { AdminDashboard } from './admin-dashboard/admin-dashboard';
import { AuthUser } from '../../core/models/auth.model';
import { AuthService } from '../../core/services/auth.service';
import { Profile } from '../profile/profile';

interface DashboardState {
  loading: boolean;
  user: AuthUser | null;
  error: unknown;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [AsyncPipe, Profile, SuperadminDashboard, AdminDashboard],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private readonly authService = inject(AuthService);

  readonly userState$ = this.authService.getCurrentUser().pipe(
    map((user): DashboardState => {
      return {
        loading: false,
        user,
        error: null,
      };
    }),
    catchError((error) => {
      console.error('Dashboard user error:', error);

      return of<DashboardState>({
        loading: false,
        user: null,
        error,
      });
    }),
    startWith({
      loading: true,
      user: null,
      error: null,
    } as DashboardState),
  );
}
