import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, shareReplay, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Admin, CreateAdminInput } from '../models/admin.model';

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/admins`;

  private adminsCache$?: Observable<Admin[]>;

  getAll(): Observable<Admin[]> {
    if (!this.adminsCache$) {
      this.adminsCache$ = this.http
        .get<Admin[]>(this.apiUrl)
        .pipe(shareReplay({ bufferSize: 1, refCount: false }));
    }

    return this.adminsCache$;
  }

  getById(id: string): Observable<Admin> {
    return this.http.get<Admin>(`${this.apiUrl}/${id}`);
  }

  create(input: CreateAdminInput): Observable<Admin> {
    return this.http.post<Admin>(this.apiUrl, input).pipe(tap(() => this.invalidateAdminsCache()));
  }

  activate(id: string): Observable<void> {
    return this.http
      .patch<void>(`${this.apiUrl}/${id}/activate`, {})
      .pipe(tap(() => this.invalidateAdminsCache()));
  }

  deactivate(id: string): Observable<void> {
    return this.http
      .patch<void>(`${this.apiUrl}/${id}/deactivate`, {})
      .pipe(tap(() => this.invalidateAdminsCache()));
  }

  private invalidateAdminsCache(): void {
    this.adminsCache$ = undefined;
  }
}
