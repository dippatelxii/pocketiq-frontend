import { computed, inject, Injectable, signal } from '@angular/core';
import { defer, finalize, map, Observable, of, tap } from 'rxjs';

import { AuthUser } from '../../../core/models/auth.models';
import { AuthService } from '../../../core/services/auth.service';
import { formatTotal } from '../../../shared/money';
import {
  ExpenseFrequency,
  OnboardingStatus,
  RecurringExpense,
  SavedRecord,
  StudentProfile,
  StudentProfileRequest,
} from '../models/onboarding.models';
import { ONBOARDING_STEPS, StepPath } from '../models/onboarding-steps';
import { OnboardingService, RecordApi } from './onboarding.service';

/** What a student typed but has not saved, kept while they look at another step. */
export interface Draft {
  recordId: number | null;
  value: Record<string, unknown>;
}

type Track = <V>(request: Observable<V>) => Observable<V>;

/** One list of saved records, changed only after the backend has confirmed. */
export class RecordCollection<T extends SavedRecord, R> {
  private readonly records = signal<T[]>([]);
  readonly items = this.records.asReadonly();

  constructor(
    private readonly api: RecordApi<T, R>,
    private readonly track: Track,
  ) {}

  replaceAll(items: T[]): void {
    this.records.set(items);
  }

  create(request: R): Observable<T> {
    return this.track(this.api.create(request)).pipe(
      tap((saved) => this.records.update((items) => [...items, saved])),
    );
  }

  update(id: number, request: R): Observable<T> {
    return this.track(this.api.update(id, request)).pipe(
      tap((saved) =>
        this.records.update((items) => items.map((item) => (item.id === id ? saved : item))),
      ),
    );
  }

  delete(id: number): Observable<void> {
    return this.track(this.api.delete(id)).pipe(
      tap(() => this.records.update((items) => items.filter((item) => item.id !== id))),
    );
  }
}

const TIMES_PER_YEAR: Record<ExpenseFrequency, number> = {
  [ExpenseFrequency.Weekly]: 52,
  [ExpenseFrequency.Biweekly]: 26,
  [ExpenseFrequency.Monthly]: 12,
  [ExpenseFrequency.Yearly]: 1,
};

export function monthlyTotal(expenses: RecurringExpense[]): string {
  return formatTotal(
    expenses.map(({ amount, frequency, currency }) => ({
      amount: (amount * TIMES_PER_YEAR[frequency]) / 12,
      currency,
    })),
  );
}

/** The student's onboarding data as last confirmed by the backend, shared by all steps. */
@Injectable({ providedIn: 'root' })
export class OnboardingStore {
  private readonly api = inject(OnboardingService);
  private readonly auth = inject(AuthService);

  private loadedFor: AuthUser | null = null;
  private readonly pendingSaves = signal(0);
  private readonly hasSaved = signal(false);
  private readonly drafts = signal<Partial<Record<StepPath, Draft>>>({});

  private readonly track: Track = (request) =>
    defer(() => {
      this.pendingSaves.update((count) => count + 1);
      this.hasSaved.set(false);
      return request.pipe(
        tap(() => this.hasSaved.set(true)),
        finalize(() => this.pendingSaves.update((count) => count - 1)),
      );
    });

  readonly profile = signal<StudentProfile | null>(null);
  readonly status = signal<OnboardingStatus | null>(null);
  readonly fundingSources = new RecordCollection(this.api.fundingSources, this.track);
  readonly bankAccounts = new RecordCollection(this.api.bankAccounts, this.track);
  readonly recurringExpenses = new RecordCollection(this.api.recurringExpenses, this.track);
  readonly upcomingPayments = new RecordCollection(this.api.upcomingPayments, this.track);

  readonly saveState = computed(() =>
    this.pendingSaves() > 0 ? 'saving' : this.hasSaved() ? 'saved' : 'idle',
  );

  /** Study dates are needed to complete onboarding, so step 1 is not finished without them. */
  readonly profileReady = computed(() => {
    const profile = this.profile();
    return !!profile?.programStartDate && !!profile.expectedGraduationDate;
  });

  /** A short line for each step that has saved information. A step without one is not done. */
  readonly summaries = computed<Partial<Record<StepPath, string>>>(() => {
    const profile = this.profile();
    const sources = this.fundingSources.items().length;
    const accounts = this.bankAccounts.items();
    const expenses = this.recurringExpenses.items();
    const payments = this.upcomingPayments.items();
    const unpaid = payments.filter((payment) => !payment.isPaid);

    return {
      profile: this.profileReady() ? profile?.institutionName : undefined,
      funding: sources ? `${sources} ${sources === 1 ? 'source' : 'sources'}` : undefined,
      accounts:
        formatTotal(
          accounts.map(({ currentBalance, currency }) => ({ amount: currentBalance, currency })),
        ) || undefined,
      expenses: expenses.length ? `About ${monthlyTotal(expenses)} a month` : undefined,
      payments: unpaid.length
        ? `${formatTotal(unpaid)} to pay`
        : payments.length
          ? 'All paid'
          : undefined,
      goals: profile?.primaryFinancialGoal ?? undefined,
    };
  });

  /**
   * Where a returning student continues: the step after the last one with saved information.
   * Skipped steps leave no trace on the backend, so this avoids sending students back to them.
   */
  readonly resumeStep = computed<StepPath>(() => {
    if (!this.profileReady()) {
      return 'profile';
    }
    const summaries = this.summaries();
    const lastDone = ONBOARDING_STEPS.map((step) => !!summaries[step.path]).lastIndexOf(true);
    return ONBOARDING_STEPS[lastDone + 1].path;
  });

  readonly unfinishedSteps = computed(() =>
    ONBOARDING_STEPS.filter((step) => this.drafts()[step.path]),
  );

  /** Loads once per sign-in. */
  load(): Observable<void> {
    return this.loadedFor && this.loadedFor === this.auth.user() ? of(undefined) : this.refresh();
  }

  refresh(): Observable<void> {
    const user = this.auth.user();
    return this.api.getOverview().pipe(
      tap((overview) => {
        if (this.loadedFor?.userId !== user?.userId) {
          this.clear();
        }
        this.loadedFor = user;
        this.status.set(overview.status);
        this.profile.set(overview.profile);
        this.fundingSources.replaceAll(overview.fundingSources);
        this.bankAccounts.replaceAll(overview.bankAccounts);
        this.recurringExpenses.replaceAll(overview.recurringExpenses);
        this.upcomingPayments.replaceAll(overview.upcomingPayments);
      }),
      map(() => undefined),
    );
  }

  saveProfile(request: StudentProfileRequest): Observable<StudentProfile> {
    return this.track(this.api.saveProfile(request)).pipe(
      tap((profile) => this.profile.set(profile)),
    );
  }

  complete(): Observable<OnboardingStatus> {
    return this.api.complete().pipe(tap((status) => this.status.set(status)));
  }

  draft(step: StepPath): Draft | null {
    return this.drafts()[step] ?? null;
  }

  setDraft(step: StepPath, draft: Draft | null): void {
    this.drafts.update((drafts) => ({ ...drafts, [step]: draft ?? undefined }));
  }

  /** Forgets everything held in the browser. Nothing on the backend changes. */
  clear(): void {
    this.loadedFor = null;
    this.status.set(null);
    this.profile.set(null);
    this.fundingSources.replaceAll([]);
    this.bankAccounts.replaceAll([]);
    this.recurringExpenses.replaceAll([]);
    this.upcomingPayments.replaceAll([]);
    this.drafts.set({});
    this.hasSaved.set(false);
  }
}
