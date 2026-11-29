import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, catchError, filter, switchMap, take, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

const ALREADY_RETRIED = new HttpContextToken<boolean>(() => false);

let isRefreshing = false;
const refreshSubject = new BehaviorSubject<boolean | null>(null);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const authRequest = req.clone({ withCredentials: true });

  // Only skip refresh for login/register/refresh/logout so /me CAN refresh on 401
  const excludedEndpoints = [
    '/api/auth/login',
    '/api/auth/register',
    '/api/auth/refresh',
    '/api/auth/logout',
  ];

  if (excludedEndpoints.some((endpoint) => req.url.includes(endpoint))) {
    return next(authRequest);
  }

  return next(authRequest).pipe(
    catchError((error: HttpErrorResponse) => {
      const alreadyRetried = req.context.get(ALREADY_RETRIED);

      if (error.status !== 401 || alreadyRetried) {
        return throwError(() => error);
      }

      const retriedRequest = authRequest.clone({
        context: req.context.set(ALREADY_RETRIED, true),
      });

      if (isRefreshing) {
        return refreshSubject.pipe(
          filter((result): result is boolean => result !== null),
          take(1),
          switchMap((success) => (success ? next(retriedRequest) : throwError(() => error))),
        );
      }

      isRefreshing = true;
      refreshSubject.next(null);

      return authService.refresh().pipe(
        switchMap(() => {
          isRefreshing = false;
          refreshSubject.next(true);
          return next(retriedRequest);
        }),
        catchError((refreshError) => {
          isRefreshing = false;
          refreshSubject.next(false);

          if (!router.url.startsWith('/login')) {
            router.navigate(['/login']);
          }

          return throwError(() => refreshError);
        }),
      );
    }),
  );
};
