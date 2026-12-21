import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { CanActivateFn, GuardResult, RedirectCommand, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';

import { OnboardingStore } from '../services/onboarding.store';

/** Loads the saved onboarding data, then lets the route through only in the expected state. */
function requireOnboarding(completed: boolean, otherwise: string): CanActivateFn {
  return (_route, state) => {
    const store = inject(OnboardingStore);
    const router = inject(Router);

    return store.load().pipe(
      map(() => store.status()?.onboardingCompleted === completed || router.parseUrl(otherwise)),
      catchError((error: unknown) => {
        // The interceptor is already on its way to the login page
        if (error instanceof HttpErrorResponse && error.status === 401) {
          return of<GuardResult>(false);
        }
        const errorPage = router.createUrlTree(['/connection-error'], {
          queryParams: { from: state.url },
        });
        return of<GuardResult>(new RedirectCommand(errorPage, { replaceUrl: true }));
      }),
    );
  };
}

export const onboardingCompletedGuard = requireOnboarding(true, '/onboarding');
export const onboardingIncompleteGuard = requireOnboarding(false, '/dashboard');

/** Opens the step where the student left off. */
export const resumeGuard: CanActivateFn = () =>
  inject(Router).createUrlTree(['/onboarding', inject(OnboardingStore).resumeStep()]);

/** Everything else is stored under the profile, so the backend needs that first. */
export const profileSavedGuard: CanActivateFn = () =>
  inject(OnboardingStore).profile() !== null || inject(Router).parseUrl('/onboarding/profile');
