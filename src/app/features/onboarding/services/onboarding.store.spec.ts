import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../../environments/environment';
import {
  AccountType,
  BankAccount,
  ExpenseCategory,
  ExpenseFrequency,
  ExpenseType,
  RecurringExpense,
  StudentProfile,
} from '../models/onboarding.models';
import { monthlyTotal, OnboardingStore } from './onboarding.store';

const saved = { id: 1, createdAt: '', updatedAt: '' };
const profile: StudentProfile = {
  ...saved,
  institutionName: 'Conestoga College',
  province: 'ONTARIO',
  programName: 'Nursing',
  programStartDate: '2026-09-08',
  expectedGraduationDate: '2028-04-28',
  internationalStudent: true,
  primaryFinancialGoal: null,
  reviewFrequency: null,
};
const expense = (amount: number, frequency: ExpenseFrequency): RecurringExpense => ({
  ...saved,
  expenseName: 'Expense',
  category: ExpenseCategory.Other,
  amount,
  frequency,
  nextDueDate: null,
  expenseType: ExpenseType.Fixed,
  currency: 'CAD',
});
const account: BankAccount = {
  ...saved,
  accountName: 'Main',
  institutionName: 'TD',
  accountType: AccountType.Chequing,
  currentBalance: 2500,
  currency: 'CAD',
  balanceUpdatedAt: '',
};

describe('OnboardingStore', () => {
  let store: OnboardingStore;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(OnboardingStore);
    http = TestBed.inject(HttpTestingController);
  });

  it('starts at the profile, and returns to it while the study dates are missing', () => {
    expect(store.resumeStep()).toBe('profile');
    store.profile.set({ ...profile, expectedGraduationDate: null });
    expect(store.resumeStep()).toBe('profile');
  });

  it('resumes after the last step with saved information, past any skipped ones', () => {
    store.profile.set(profile);
    expect(store.resumeStep()).toBe('funding');
    store.recurringExpenses.replaceAll([expense(850, ExpenseFrequency.Monthly)]);
    expect(store.resumeStep()).toBe('payments');
    store.profile.set({ ...profile, primaryFinancialGoal: 'Save money for tuition' });
    expect(store.resumeStep()).toBe('review');
  });

  it('averages weekly and yearly expenses over a month', () => {
    expect(
      monthlyTotal([
        expense(850, ExpenseFrequency.Monthly),
        expense(120, ExpenseFrequency.Yearly),
        expense(30, ExpenseFrequency.Weekly),
      ]),
    ).toBe('$990.00');
  });

  it('changes a list only after the backend confirms', () => {
    const url = `${environment.apiUrl}/onboarding/bank-accounts`;
    const { id, createdAt, updatedAt, balanceUpdatedAt, ...request } = account;

    store.bankAccounts.create(request).subscribe({ error: () => {} });
    expect(store.saveState()).toBe('saving');
    http.expectOne(url).flush(null, { status: 500, statusText: 'Server Error' });
    expect(store.bankAccounts.items()).toEqual([]);
    expect(store.saveState()).toBe('idle');

    store.bankAccounts.create(request).subscribe();
    http.expectOne(url).flush(account);
    expect(store.bankAccounts.items()).toEqual([account]);
    expect(store.saveState()).toBe('saved');
  });
});
