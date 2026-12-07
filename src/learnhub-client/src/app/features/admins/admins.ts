import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminService } from '../../core/services/admin.service';
import { Admin } from '../../core/models/admin.model';

@Component({
  selector: 'app-admins-list',
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule],
  templateUrl: './admins.html',
  styleUrl: './admins.scss',
})
export class Admins implements OnInit {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);

  admins = signal<Admin[]>([]);
  isLoading = signal(true);
  errorMessage = signal('');
  updatingId = signal<Admin['id'] | null>(null);

  showCreateModal = signal(false);
  isCreating = signal(false);
  createError = signal('');

  // Password setup URL modal
  setPasswordUrl = signal<string | null>(null);
  copySuccess = signal(false);

  adminForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  ngOnInit(): void {
    this.loadAdmins();
  }

  loadAdmins(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.adminService.getAll().subscribe({
      next: (admins) => {
        this.admins.set(admins);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load administrators.');
        this.isLoading.set(false);
      },
    });
  }

  openCreateModal(): void {
    this.adminForm.reset();
    this.createError.set('');
    this.showCreateModal.set(true);
  }

  closeCreateModal(): void {
    if (this.isCreating()) return;

    this.showCreateModal.set(false);
    this.createError.set('');
    this.adminForm.reset();
  }

  createAdmin(): void {
    if (this.adminForm.invalid) {
      this.adminForm.markAllAsTouched();
      return;
    }

    this.isCreating.set(true);
    this.createError.set('');

    this.adminService.create(this.adminForm.getRawValue()).subscribe({
      next: (admin) => {
        this.admins.update((list) => [admin, ...list]);

        this.isCreating.set(false);
        this.showCreateModal.set(false);
        this.adminForm.reset();

        this.copySuccess.set(false);
        this.setPasswordUrl.set(admin.setPasswordUrl);
      },
      error: (err) => {
        this.createError.set(err.error?.message ?? 'Failed to create administrator.');
        this.isCreating.set(false);
      },
    });
  }

  async copySetPasswordUrl(): Promise<void> {
    const url = this.setPasswordUrl();
    if (!url) return;

    try {
      await navigator.clipboard.writeText(url);
      this.copySuccess.set(true);
    } catch {
      this.errorMessage.set('Failed to copy password setup URL.');
    }
  }

  closePasswordModal(): void {
    this.setPasswordUrl.set(null);
    this.copySuccess.set(false);
  }

  toggleStatus(admin: Admin): void {
    if (this.updatingId() === admin.id) return;

    this.updatingId.set(admin.id);
    this.errorMessage.set('');

    const request = admin.isActive
      ? this.adminService.deactivate(admin.id)
      : this.adminService.activate(admin.id);

    request.subscribe({
      next: () => {
        this.admins.update((list) =>
          list.map((item) => (item.id === admin.id ? { ...item, isActive: !item.isActive } : item)),
        );
        this.updatingId.set(null);
      },
      error: () => {
        this.errorMessage.set(
          `Failed to ${admin.isActive ? 'deactivate' : 'activate'} administrator.`,
        );
        this.updatingId.set(null);
      },
    });
  }
}
