import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  Instructor,
  InstructorVerificationHistory,
  UpdateInstructorStatusInput,
  ChangeInstructorRoleInput,
} from '../models/instructor.model';

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class InstructorsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/instructors`;

  getAll(): Observable<Instructor[]> {
    return this.http.get<Instructor[]>(this.apiUrl);
  }

  getById(id: string): Observable<Instructor> {
    return this.http.get<Instructor>(`${this.apiUrl}/${id}`);
  }

  updateRole(id: string, dto: ChangeInstructorRoleInput): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${id}`, dto);
  }

  updateStatus(id: string, dto: UpdateInstructorStatusInput): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${id}/status`, dto);
  }

  activate(id: string): Observable<Instructor> {
    return this.http.patch<Instructor>(`${this.apiUrl}/${id}/activate`, {});
  }

  deactivate(id: string): Observable<Instructor> {
    return this.http.patch<Instructor>(`${this.apiUrl}/${id}/deactivate`, {});
  }

  getHistory(id: string): Observable<InstructorVerificationHistory[]> {
    return this.http.get<InstructorVerificationHistory[]>(`${this.apiUrl}/${id}/history`);
  }
}
