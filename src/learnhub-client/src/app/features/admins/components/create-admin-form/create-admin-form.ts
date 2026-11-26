import { Component, inject, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminService } from '../../../../core/services/admin.service';
import { Admin } from '../../../../core/models/admin.model';

@Component({
  selector: 'app-create-admin-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './create-admin-form.html',
  styleUrl: './create-admin-form.scss',
})
export class CreateAdminForm {
  private fb = inject(FormBuilder);
  private adminService = inject(AdminService);

  created = output<Admin>();
  cancelled = output<void>();

  isSubmitting = signal(false);
  errorMessage = signal('');

  form = this.fb.nonNullable.group({
    userName: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  submit(): void {
    if (this.form.invalid || this.isSubmitting()) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    this.adminService.create(this.form.getRawValue()).subscribe({
      next: (newAdmin) => {
        this.isSubmitting.set(false);
        this.form.reset();
        this.created.emit(newAdmin);
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.message || 'Failed to create administrator.');
        this.isSubmitting.set(false);
      },
    });
  }

  cancel(): void {
    if (!this.isSubmitting()) {
      this.form.reset();
      this.cancelled.emit();
    }
  }
}
