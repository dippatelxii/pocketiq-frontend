import { Component, computed, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';

import { ChoiceGroup } from '../../../../shared/choice-group';
import { Field, FieldControl } from '../../../../shared/field';
import { Icon } from '../../../../shared/icon';
import { formatTotal, parseMoney } from '../../../../shared/money';
import { MoneyField } from '../../../../shared/money-field';
import { maxLength, money, required } from '../../../../shared/validators';
import { EditorActions } from '../../components/editor-actions';
import { RecordCard } from '../../components/record-card';
import { StepHeader } from '../../components/step-header';
import { StepNavigation } from '../../components/step-navigation';
import { AccountType, BankAccount, BankAccountRequest } from '../../models/onboarding.models';
import { ACCOUNT_TYPES } from '../../models/onboarding-options';
import { summarizeAccount } from '../../models/record-summaries';
import { RecordStep } from '../record-step';

@Component({
  selector: 'app-bank-accounts-step',
  imports: [
    ReactiveFormsModule,
    Field,
    FieldControl,
    MoneyField,
    ChoiceGroup,
    Icon,
    EditorActions,
    RecordCard,
    StepHeader,
    StepNavigation,
  ],
  host: { class: 'step' },
  templateUrl: './bank-accounts-step.html',
})
export class BankAccountsStep extends RecordStep<BankAccount, BankAccountRequest> {
  readonly step = 'accounts';

  protected readonly records = this.store.bankAccounts;
  protected readonly summarize = summarizeAccount;
  protected readonly accountTypes = ACCOUNT_TYPES;
  protected readonly total = computed(() =>
    formatTotal(
      this.records
        .items()
        .map(({ currentBalance, currency }) => ({ amount: currentBalance, currency })),
    ),
  );

  protected readonly form = inject(NonNullableFormBuilder).group({
    accountName: ['', [required('Please name this account'), maxLength(100)]],
    institutionName: ['', [required('Please enter your bank'), maxLength(100)]],
    accountType: [AccountType.Chequing],
    currentBalance: [
      '',
      [required('Please enter the balance. Use 0 if it is empty'), money({ allowZero: true })],
    ],
    currency: ['CAD'],
  });

  override ngOnInit(): void {
    if (!this.records.items().length) {
      this.openEditor(null, {});
    }
    super.ngOnInit();
  }

  protected toForm(account: BankAccount) {
    return { ...account, currentBalance: account.currentBalance.toFixed(2) };
  }

  protected toRequest(): BankAccountRequest {
    const value = this.form.getRawValue();
    return {
      accountName: value.accountName.trim(),
      institutionName: value.institutionName.trim(),
      accountType: value.accountType,
      currentBalance: parseMoney(value.currentBalance)!,
      currency: value.currency,
    };
  }
}
