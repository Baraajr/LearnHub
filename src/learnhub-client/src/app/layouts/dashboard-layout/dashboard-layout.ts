import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AuthUser, UserRole } from '../../core/models/auth.model';

interface NavItem {
  label: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-dashboard-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './dashboard-layout.html',
  styleUrl: './dashboard-layout.scss',
})
export class DashboardLayout implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  currentUser = signal<AuthUser | null>(null);

  currentRole = signal<UserRole>('SUPERADMIN');

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe({
      next: (user) => {
        this.currentUser.set(user);
        this.currentRole.set(user.role);
      },
      error: (error) => console.error('Failed to load user:', error),
    });
  }

  private readonly navigation: Record<UserRole, NavItem[]> = {
    SUPERADMIN: [
      { label: 'Dashboard', route: '/dashboard', icon: '▦' },
      { label: 'Admins', route: '/admins', icon: '♙' },
      { label: 'Instructors', route: '/instructors', icon: '♧' },
      { label: 'Students', route: '/students', icon: '♧' },
    ],
    ADMIN: [
      { label: 'Dashboard', route: '/dashboard', icon: '▦' },
      { label: 'Instructors', route: '/instructors', icon: '♧' },
      { label: 'Students', route: '/students', icon: '♧' },
    ],
    STUDENT: [{ label: 'Dashboard', route: '/dashboard', icon: '▦' }],
    INSTRUCTOR: [{ label: 'Dashboard', route: '/dashboard', icon: '▦' }],
  };

  get navItems(): NavItem[] {
    return this.navigation[this.currentRole()];
  }

  onLogout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.currentUser.set(null);
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('Logout failed:', error);
      },
    });
  }
}
