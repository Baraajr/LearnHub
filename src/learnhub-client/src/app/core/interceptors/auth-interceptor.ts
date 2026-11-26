import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, catchError, filter, switchMap, take, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

let isRefreshing = false;
const refreshSubject = new BehaviorSubject<boolean | null>(null);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const authRequest = req.clone({ withCredentials: true });

  // Don't attempt refresh for authentication endpoints.
  const excludedEndpoints = ['/api/auth/login', '/api/auth/register', '/api/auth/refresh'];

  const shouldSkipRefresh = excludedEndpoints.some((endpoint) => req.url.includes(endpoint));

  if (shouldSkipRefresh) {
    return next(authRequest);
  }

  return next(authRequest).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401) {
        return throwError(() => error);
      }

      if (isRefreshing) {
        return refreshSubject.pipe(
          filter((result) => result !== null),
          take(1),
          switchMap((success) => (success ? next(authRequest) : throwError(() => error))),
        );
      }

      isRefreshing = true;
      refreshSubject.next(null);

      return authService.refresh().pipe(
        switchMap(() => {
          isRefreshing = false;
          refreshSubject.next(true);
          return next(authRequest);
        }),
        catchError((refreshError) => {
          isRefreshing = false;
          refreshSubject.next(false);

          router.navigate(['/login']);

          return throwError(() => refreshError);
        }),
      );
    }),
  );
};
