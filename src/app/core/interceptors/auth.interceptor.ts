import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';

/** Signs requests to our own API, and returns to the login page when the backend rejects them. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const authorization = auth.authorization();

  const isProtected =
    request.url.startsWith(`${environment.apiUrl}/`) &&
    !request.url.startsWith(`${environment.apiUrl}/auth/`);
  if (!authorization || !isProtected) {
    return next(request);
  }

  return next(request.clone({ setHeaders: { Authorization: authorization } })).pipe(
    tap({
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          auth.logout();
          router.navigate(['/login'], { queryParams: { reason: 'expired' } });
        }
      },
    }),
  );
};
