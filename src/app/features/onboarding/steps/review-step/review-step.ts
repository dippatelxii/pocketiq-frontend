import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { finalize, Observable, of } from 'rxjs';

import { describeApiError, fieldErrorsOf } from '../../../../core/api-errors';
import { formatDate } from '../../../../shared/dates';
import { Icon } from '../../../../shared/icon';
import { Logo } from '../../../../shared/logo';
import { StepHeader } from '../../components/step-header';
import { OnboardingStep, StepPath } from '../../models/onboarding-steps';
import { PROVINCES, REVIEW_FREQUENCIES } from '../../models/onboarding-options';
import {
  RecordSummary,
  summarizeAccount,
  summarizeExpense,
  summarizeFunding,
  summarizePayment,
} from '../../models/record-summaries';
import { OnboardingStore } from '../../services/onboarding.store';

interface RecordSection {
  step: StepPath;
  title: string;
  empty: string;
  records: RecordSummary[];
  total?: { label: string; value: string };
}

/** Where to fix each requirement the backend can report as missing. */
const REQUIREMENT_STEPS: Record<string, StepPath> = {
  profile: 'profile',
  programStartDate: 'profile',
  expectedGraduationDate: 'profile',
  availableFunds: 'accounts',
};

const DASHBOARD_DELAY_MS = 3500;

@Component({
  selector: 'app-review-step',
  imports: [RouterLink, Icon, Logo, StepHeader],
  host: { class: 'step' },
  templateUrl: './review-step.html',
  styleUrl: './review-step.scss',
})
export class ReviewStep implements OnboardingStep, OnInit, OnDestroy {
  readonly step = 'review';

  private readonly router = inject(Router);
  protected readonly store = inject(OnboardingStore);

  protected readonly checking = signal(true);
  protected readonly completing = signal(false);
  protected readonly error = signal('');
  private redirect?: ReturnType<typeof setTimeout>;

  protected readonly completed = computed(() => !!this.store.status()?.onboardingCompleted);
  protected readonly missing = computed(() =>
    Object.entries(this.store.status()?.missingRequirements ?? {}).map(([key, message]) => ({
      message,
      step: REQUIREMENT_STEPS[key],
    })),
  );

  protected readonly profileRows = computed(() => {
    const profile = this.store.profile();
    const date = (value?: string | null) => (value ? formatDate(value) : 'Not added');
    return profile
      ? [
          { label: 'Institution', value: profile.institutionName },
          { label: 'Program', value: profile.programName },
          { label: 'Province', value: PROVINCES[profile.province] },
          {
            label: 'Study dates',
            value: `${date(profile.programStartDate)} to ${date(profile.expectedGraduationDate)}`,
          },
        ]
      : [];
  });

  protected readonly preferenceRows = computed(() => {
    const profile = this.store.profile();
    const frequency = REVIEW_FREQUENCIES.find(({ value }) => value === profile?.reviewFrequency);
    return [
      { label: 'Main goal', value: profile?.primaryFinancialGoal ?? 'Not chosen' },
      { label: 'Money review', value: frequency?.label ?? 'Not chosen' },
    ];
  });

  protected readonly sections = computed<RecordSection[]>(() => {
    const accountsTotal = this.store.summaries().accounts;
    return [
      {
        step: 'funding',
        title: 'Funding sources',
        empty: 'No funding sources added',
        records: this.store.fundingSources.items().map(summarizeFunding),
      },
      {
        step: 'accounts',
        title: 'Bank accounts',
        empty: 'No accounts added',
        records: this.store.bankAccounts.items().map(summarizeAccount),
        total: accountsTotal ? { label: 'Combined balance', value: accountsTotal } : undefined,
      },
      {
        step: 'expenses',
        title: 'Regular expenses',
        empty: 'No regular expenses added',
        records: this.store.recurringExpenses.items().map(summarizeExpense),
      },
      {
        step: 'payments',
        title: 'Upcoming payments',
        empty: 'No upcoming payments added',
        records: this.store.upcomingPayments.items().map((payment) => {
          const summary = summarizePayment(payment);
          return payment.isPaid ? { ...summary, detail: `${summary.detail} · Paid` } : summary;
        }),
      },
    ];
  });

  ngOnInit(): void {
    this.check();
  }

  ngOnDestroy(): void {
    clearTimeout(this.redirect);
  }

  hasUnsavedChanges(): boolean {
    return false;
  }

  saveProgress(): Observable<boolean> {
    return of(true);
  }

  /** Reloads everything, so the review shows what is really saved and what is still missing. */
  protected check(): void {
    this.checking.set(true);
    this.error.set('');
    this.store
      .refresh()
      .pipe(finalize(() => this.checking.set(false)))
      .subscribe({ error: (error: unknown) => this.error.set(describeApiError(error)) });
  }

  protected complete(): void {
    if (this.completing()) {
      return;
    }
    this.completing.set(true);
    this.error.set('');

    this.store
      .complete()
      .pipe(finalize(() => this.completing.set(false)))
      .subscribe({
        next: () => {
          this.redirect = setTimeout(
            () => this.router.navigateByUrl('/dashboard'),
            DASHBOARD_DELAY_MS,
          );
        },
        error: (error: unknown) => {
          this.error.set(
            [describeApiError(error), ...Object.values(fieldErrorsOf(error))].join('. '),
          );
        },
      });
  }
}
