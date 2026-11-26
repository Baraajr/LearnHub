import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { StudentsService } from '../../core/services/student.service';
import { Student, UserRole } from '../../core/models/student.model';

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule],
  templateUrl: './students.html',
  styleUrl: './students.scss',
})
export class Students implements OnInit {
  private readonly studentsService = inject(StudentsService);
  private readonly fb = inject(FormBuilder);

  readonly UserRole = UserRole;

  students = signal<Student[]>([]);
  isLoading = signal(false);
  errorMessage = signal('');
  updatingId = signal<string | null>(null);

  selectedStudent = signal<Student | null>(null);
  showDetailsModal = signal(false);
  isUpdatingRole = signal(false);
  modalError = signal('');

  roleForm = this.fb.group({
    role: [UserRole.STUDENT, Validators.required],
  });

  ngOnInit(): void {
    this.loadStudents();
  }

  loadStudents(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.studentsService.getAll().subscribe({
      next: (students) => {
        this.students.set(students);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load students.');
        this.isLoading.set(false);
      },
    });
  }

  openDetails(student: Student): void {
    this.selectedStudent.set(student);
    this.roleForm.reset({ role: UserRole.STUDENT });
    this.modalError.set('');
    this.showDetailsModal.set(true);

    // Load the actual user role from the backend.
    this.studentsService.getById(student.id).subscribe({
      error: () => this.modalError.set('Failed to load student details.'),
    });
  }

  closeDetailsModal(): void {
    if (this.isUpdatingRole()) return;

    this.showDetailsModal.set(false);
    this.selectedStudent.set(null);
    this.modalError.set('');
  }

  updateRole(): void {
    const student = this.selectedStudent();

    if (!student || this.roleForm.invalid) return;

    this.isUpdatingRole.set(true);
    this.modalError.set('');

    this.studentsService
      .updateRole(student.id, {
        role: this.roleForm.getRawValue().role!,
      })
      .subscribe({
        next: () => {
          this.isUpdatingRole.set(false);
          this.closeDetailsModal();
          this.loadStudents();
        },
        error: () => {
          this.modalError.set('Failed to update student role.');
          this.isUpdatingRole.set(false);
        },
      });
  }

  toggleStatus(student: Student): void {
    if (this.updatingId()) return;

    this.updatingId.set(student.id);
    this.errorMessage.set('');

    const request = student.isActive
      ? this.studentsService.deactivate(student.id)
      : this.studentsService.activate(student.id);

    request.subscribe({
      next: () => {
        this.students.update((students) =>
          students.map((item) =>
            item.id === student.id ? { ...item, isActive: !item.isActive } : item,
          ),
        );

        this.updatingId.set(null);
      },
      error: () => {
        this.errorMessage.set('Failed to update student status.');
        this.updatingId.set(null);
      },
    });
  }
}
