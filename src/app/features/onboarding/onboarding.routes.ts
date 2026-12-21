import { Routes } from '@angular/router';

import { profileSavedGuard, resumeGuard } from './guards/onboarding.guards';
import { Onboarding } from './onboarding';
import { BankAccountsStep } from './steps/bank-accounts-step/bank-accounts-step';
import { FinancialGoalsStep } from './steps/financial-goals-step/financial-goals-step';
import { FundingSourcesStep } from './steps/funding-sources-step/funding-sources-step';
import { RecurringExpensesStep } from './steps/recurring-expenses-step/recurring-expenses-step';
import { ReviewStep } from './steps/review-step/review-step';
import { StudentProfileStep } from './steps/student-profile-step/student-profile-step';
import { UpcomingPaymentsStep } from './steps/upcoming-payments-step/upcoming-payments-step';

/** The paths match StepPath in onboarding-steps.ts. */
export const onboardingRoutes: Routes = [
  {
    path: '',
    component: Onboarding,
    children: [
      { path: '', pathMatch: 'full', canActivate: [resumeGuard], children: [] },
      { path: 'profile', component: StudentProfileStep, title: 'Your studies | PocketIQ' },
      {
        path: '',
        canActivate: [profileSavedGuard],
        children: [
          { path: 'funding', component: FundingSourcesStep, title: 'Funding sources | PocketIQ' },
          { path: 'accounts', component: BankAccountsStep, title: 'Bank accounts | PocketIQ' },
          {
            path: 'expenses',
            component: RecurringExpensesStep,
            title: 'Regular expenses | PocketIQ',
          },
          {
            path: 'payments',
            component: UpcomingPaymentsStep,
            title: 'Upcoming payments | PocketIQ',
          },
          { path: 'goals', component: FinancialGoalsStep, title: 'Goals | PocketIQ' },
          { path: 'review', component: ReviewStep, title: 'Review | PocketIQ' },
        ],
      },
    ],
  },
];
