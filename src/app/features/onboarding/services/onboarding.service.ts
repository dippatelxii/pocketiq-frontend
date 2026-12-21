import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  BankAccount,
  BankAccountRequest,
  FundingSource,
  FundingSourceRequest,
  OnboardingOverview,
  OnboardingStatus,
  RecurringExpense,
  RecurringExpenseRequest,
  StudentProfile,
  StudentProfileRequest,
  UpcomingPayment,
  UpcomingPaymentRequest,
} from '../models/onboarding.models';

/** Create, update and delete for one kind of record. Lists arrive with the overview. */
export class RecordApi<T, R> {
  constructor(
    private readonly http: HttpClient,
    private readonly url: string,
  ) {}

  create(request: R): Observable<T> {
    return this.http.post<T>(this.url, request);
  }

  /** Replaces the whole record: anything left out of the request is cleared. */
  update(id: number, request: R): Observable<T> {
    return this.http.put<T>(`${this.url}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

/** The onboarding REST API. It holds no state; see OnboardingStore for that. */
@Injectable({ providedIn: 'root' })
export class OnboardingService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/onboarding`;

  readonly fundingSources = new RecordApi<FundingSource, FundingSourceRequest>(
    this.http,
    `${this.url}/funding-sources`,
  );
  readonly bankAccounts = new RecordApi<BankAccount, BankAccountRequest>(
    this.http,
    `${this.url}/bank-accounts`,
  );
  readonly recurringExpenses = new RecordApi<RecurringExpense, RecurringExpenseRequest>(
    this.http,
    `${this.url}/recurring-expenses`,
  );
  readonly upcomingPayments = new RecordApi<UpcomingPayment, UpcomingPaymentRequest>(
    this.http,
    `${this.url}/upcoming-payments`,
  );

  getOverview(): Observable<OnboardingOverview> {
    return this.http.get<OnboardingOverview>(this.url);
  }

  saveProfile(request: StudentProfileRequest): Observable<StudentProfile> {
    return this.http.put<StudentProfile>(`${this.url}/profile`, request);
  }

  complete(): Observable<OnboardingStatus> {
    return this.http.post<OnboardingStatus>(`${this.url}/complete`, null);
  }
}
