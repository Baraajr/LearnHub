import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay, tap } from 'rxjs';

import { ApiMessage, AuthUser, LoginRequest, RegisterRequest } from '../models/auth.model';

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  private currentUser$?: Observable<AuthUser>;

  register(data: RegisterRequest): Observable<ApiMessage> {
    return this.http
      .post<ApiMessage>(`${this.apiUrl}/register`, data, { withCredentials: true })
      .pipe(tap(() => this.invalidateCurrentUser()));
  }

  login(data: LoginRequest): Observable<ApiMessage> {
    return this.http
      .post<ApiMessage>(`${this.apiUrl}/login`, data, { withCredentials: true })
      .pipe(tap(() => this.invalidateCurrentUser()));
  }

  refresh(): Observable<ApiMessage> {
    return this.http.post<ApiMessage>(`${this.apiUrl}/refresh`, {}, { withCredentials: true });
  }

  logout(): Observable<ApiMessage> {
    return this.http
      .post<ApiMessage>(`${this.apiUrl}/logout`, {}, { withCredentials: true })
      .pipe(tap(() => this.invalidateCurrentUser()));
  }

  logoutAll(): Observable<ApiMessage> {
    return this.http
      .post<ApiMessage>(`${this.apiUrl}/logout-all`, {}, { withCredentials: true })
      .pipe(tap(() => this.invalidateCurrentUser()));
  }

  getCurrentUser(): Observable<AuthUser> {
    if (!this.currentUser$) {
      this.currentUser$ = this.http
        .get<AuthUser>(`${this.apiUrl}/me`, {
          withCredentials: true,
        })
        .pipe(shareReplay({ bufferSize: 1, refCount: false }));
    }

    return this.currentUser$;
  }

  invalidateCurrentUser(): void {
    this.currentUser$ = undefined;
  }
}
