import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import { finalize, forkJoin } from 'rxjs';

import { AdminService } from '../../../core/services/admin.service';
import { InstructorsService } from '../../../core/services/instructor.service';
import { StudentsService } from '../../../core/services/student.service';

interface DashboardStat {
  title: string;
  value: number;
  description: string;
}

interface Activatable {
  isActive: boolean;
}

interface DashboardData {
  admins: Activatable[];
  instructors: Activatable[];
  students: Activatable[];
}

const buildRoleStats = (role: string, users: Activatable[]): DashboardStat[] => [
  {
    title: `Total ${role}`,
    value: users.length,
    description: `Registered ${role.toLowerCase()}`,
  },
  {
    title: `Active ${role}`,
    value: users.filter((u) => u.isActive).length,
    description: 'Currently active accounts',
  },
];

@Component({
  selector: 'app-superadmin-dashboard',
  standalone: true,
  templateUrl: './superadmin-dashboard.html',
  imports: [DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuperadminDashboard implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly instructorsService = inject(InstructorsService);
  private readonly studentsService = inject(StudentsService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly data = signal<DashboardData | null>(null);

  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  readonly stats = computed<DashboardStat[]>(() => {
    const data = this.data();
    if (!data) return [];

    return [
      ...buildRoleStats('Administrators', data.admins),
      ...buildRoleStats('Instructors', data.instructors),
      ...buildRoleStats('Students', data.students),
    ];
  });

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    forkJoin({
      admins: this.adminService.getAll(),
      instructors: this.instructorsService.getAll(),
      students: this.studentsService.getAll(),
    })
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (data) => this.data.set(data),
        error: () => this.errorMessage.set('Failed to load dashboard statistics.'),
      });
  }
}
