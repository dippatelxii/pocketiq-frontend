import { Observable } from 'rxjs';

export type StepPath =
  'profile' | 'funding' | 'accounts' | 'expenses' | 'payments' | 'goals' | 'review';

/** In the order students see them. The paths are the URLs below /onboarding. */
export const ONBOARDING_STEPS: readonly { path: StepPath; label: string }[] = [
  { path: 'profile', label: 'Your studies' },
  { path: 'funding', label: 'Funding sources' },
  { path: 'accounts', label: 'Bank accounts' },
  { path: 'expenses', label: 'Regular expenses' },
  { path: 'payments', label: 'Upcoming payments' },
  { path: 'goals', label: 'Goals' },
  { path: 'review', label: 'Review' },
];

/** What the onboarding shell needs from whichever step is open. */
export interface OnboardingStep {
  readonly step: StepPath;
  hasUnsavedChanges(): boolean;
  /** Emits false when something the student typed could not be saved. */
  saveProgress(): Observable<boolean>;
}
