import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

import { describeApiError } from '../../core/api-errors';
import { AccountType, BankAccount, BankAccountRequest, ExpenseCategory, ExpenseFrequency, ExpenseType, FundingFrequency, FundingSource, FundingSourceRequest, FundingSourceType, RecurringExpense, RecurringExpenseRequest } from '../onboarding/models/onboarding.models';
import { OnboardingStore } from '../onboarding/services/onboarding.store';

@Component({
  selector: 'app-financial-records', standalone: true, imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './financial-records.html', styleUrl: './financial-records.scss',
})
export class FinancialRecords implements OnInit {
  readonly store = inject(OnboardingStore);
  readonly accountTypes = Object.values(AccountType);
  readonly fundingTypes = Object.values(FundingSourceType);
  readonly fundingFrequencies = Object.values(FundingFrequency);
  readonly expenseCategories = Object.values(ExpenseCategory);
  readonly expenseFrequencies = Object.values(ExpenseFrequency);
  readonly expenseTypes = Object.values(ExpenseType);
  loading = true; saving = false; error = ''; success = '';
  editingAccountId: number | null = null; editingFundingId: number | null = null; editingExpenseId: number | null = null;
  accountDraft: BankAccountRequest = this.emptyAccount();
  fundingDraft: FundingSourceRequest = this.emptyFunding();
  expenseDraft: RecurringExpenseRequest = this.emptyExpense();

  ngOnInit(): void {
    this.store.refresh().subscribe({ next: () => this.loading = false, error: (e: unknown) => { this.error = describeApiError(e); this.loading = false; } });
  }
  editAccount(r: BankAccount): void { this.closeEditors(); this.editingAccountId = r.id; this.accountDraft = { accountName:r.accountName, institutionName:r.institutionName, accountType:r.accountType, currentBalance:r.currentBalance, currency:r.currency }; }
  saveAccount(): void { if (this.editingAccountId !== null) this.runSave(this.store.bankAccounts.update(this.editingAccountId, this.accountDraft), 'Bank account updated.'); }
  editFunding(r: FundingSource): void { this.closeEditors(); this.editingFundingId = r.id; this.fundingDraft = { sourceType:r.sourceType, description:r.description, estimatedAmount:r.estimatedAmount, currency:r.currency, frequency:r.frequency, nextExpectedDate:r.nextExpectedDate, isRecurring:r.isRecurring, notes:r.notes }; }
  saveFunding(): void { if (this.editingFundingId !== null) { const request = { ...this.fundingDraft, nextExpectedDate: this.fundingDraft.nextExpectedDate || null, description: this.fundingDraft.description || null }; this.runSave(this.store.fundingSources.update(this.editingFundingId, request), 'Funding source updated.'); } }
  editExpense(r: RecurringExpense): void { this.closeEditors(); this.editingExpenseId = r.id; this.expenseDraft = { expenseName:r.expenseName, category:r.category, amount:r.amount, frequency:r.frequency, nextDueDate:r.nextDueDate, expenseType:r.expenseType, currency:r.currency }; }
  saveExpense(): void { if (this.editingExpenseId !== null) { const request = { ...this.expenseDraft, nextDueDate: this.expenseDraft.nextDueDate || null }; this.runSave(this.store.recurringExpenses.update(this.editingExpenseId, request), 'Recurring expense updated.'); } }
  closeEditors(): void { this.editingAccountId = null; this.editingFundingId = null; this.editingExpenseId = null; this.error = ''; this.success = ''; }
  private runSave<T>(request: Observable<T>, message: string): void {
    this.saving = true; this.error = ''; this.success = '';
    request.subscribe({ next: () => { this.saving = false; this.closeEditors(); this.success = message; }, error: (e: unknown) => { this.saving = false; this.error = describeApiError(e); } });
  }
  private emptyAccount(): BankAccountRequest { return { accountName:'', institutionName:'', accountType:AccountType.Chequing, currentBalance:0, currency:'CAD' }; }
  private emptyFunding(): FundingSourceRequest { return { sourceType:FundingSourceType.Other, description:null, estimatedAmount:null, currency:'CAD', frequency:null, nextExpectedDate:null, isRecurring:false, notes:null }; }
  private emptyExpense(): RecurringExpenseRequest { return { expenseName:'', category:ExpenseCategory.Other, amount:0, frequency:ExpenseFrequency.Monthly, nextDueDate:null, expenseType:ExpenseType.Fixed, currency:'CAD' }; }
}
