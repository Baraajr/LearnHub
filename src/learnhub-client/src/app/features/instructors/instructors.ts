import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { InstructorsService } from '../../core/services/instructor.service';
import {
  Instructor,
  InstructorVerificationHistory,
  InstructorVerificationStatus,
  UserRole,
} from '../../core/models/instructor.model';

@Component({
  selector: 'app-instructors',
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule],
  templateUrl: './instructors.html',
  styleUrl: './instructors.scss',
})
export class Instructors implements OnInit {
  private readonly instructorsService = inject(InstructorsService);
  private readonly fb = inject(FormBuilder);

  readonly Status = InstructorVerificationStatus;
  readonly Role = UserRole;

  instructors = signal<Instructor[]>([]);
  history = signal<InstructorVerificationHistory[]>([]);

  isLoading = signal(false);
  isSaving = signal(false);
  updatingId = signal<string | null>(null);

  errorMessage = signal('');
  modalError = signal('');

  selectedInstructor = signal<Instructor | null>(null);
  showDetailsModal = signal(false);

  statusForm = this.fb.group({
    status: [InstructorVerificationStatus.PENDING, Validators.required],
    rejectionReason: ['', Validators.maxLength(500)],
  });

  roleForm = this.fb.group({
    role: [UserRole.INSTRUCTOR, Validators.required],
  });
  ngOnInit(): void {
    this.loadInstructors();
  }

  loadInstructors(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.instructorsService.getAll().subscribe({
      next: (instructors) => {
        this.instructors.set(instructors);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load instructors.');
        this.isLoading.set(false);
      },
    });
  }

  openDetails(instructor: Instructor): void {
    this.selectedInstructor.set(instructor);
    this.modalError.set('');
    this.showDetailsModal.set(true);

    this.roleForm.reset({ role: instructor.role });

    this.statusForm.reset({
      status: instructor.verificationStatus,
      rejectionReason: instructor.rejectionReason ?? '',
    });

    this.instructorsService.getHistory(instructor.id).subscribe({
      next: (history) => this.history.set(history),
      error: () => this.modalError.set('Failed to load verification history.'),
    });
  }
  updateRole(): void {
    const instructor = this.selectedInstructor();

    if (!instructor || this.roleForm.invalid) return;

    this.isSaving.set(true);

    this.instructorsService
      .updateRole(instructor.id, {
        role: this.roleForm.getRawValue().role!,
      })
      .subscribe({
        next: () => {
          this.isSaving.set(false);
          this.closeModal();
          this.loadInstructors();
        },
        error: () => {
          this.modalError.set('Failed to update instructor role.');
          this.isSaving.set(false);
        },
      });
  }

  closeModal(): void {
    if (this.isSaving()) return;

    this.showDetailsModal.set(false);
    this.selectedInstructor.set(null);
    this.history.set([]);
    this.modalError.set('');
  }

  updateStatus(): void {
    const instructor = this.selectedInstructor();

    if (!instructor || this.statusForm.invalid) {
      this.statusForm.markAllAsTouched();
      return;
    }

    const { status, rejectionReason } = this.statusForm.getRawValue();

    this.isSaving.set(true);
    this.modalError.set('');

    this.instructorsService
      .updateStatus(instructor.id, {
        status: status!,
        rejectionReason: rejectionReason?.trim() || null,
      })
      .subscribe({
        next: () => {
          this.isSaving.set(false);
          this.closeModal();
          this.loadInstructors();
        },
        error: (error) => {
          this.modalError.set(error.error?.message || 'Failed to update verification status.');
          this.isSaving.set(false);
        },
      });
  }

  toggleStatus(instructor: Instructor): void {
    if (this.updatingId()) return;

    this.updatingId.set(instructor.id);

    const request = instructor.isActive
      ? this.instructorsService.deactivate(instructor.id)
      : this.instructorsService.activate(instructor.id);

    request.subscribe({
      next: () => {
        this.updatingId.set(null);
        this.loadInstructors();
      },
      error: () => {
        this.errorMessage.set('Failed to update account status.');
        this.updatingId.set(null);
      },
    });
  }
}
