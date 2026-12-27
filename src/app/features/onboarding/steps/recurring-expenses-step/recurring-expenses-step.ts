import { Component, computed, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';

import { ChoiceGroup } from '../../../../shared/choice-group';
import { DateInput } from '../../../../shared/date-input';
import { Field, FieldControl } from '../../../../shared/field';
import { Icon } from '../../../../shared/icon';
import { parseMoney } from '../../../../shared/money';
import { MoneyField } from '../../../../shared/money-field';
import {
  maxLength,
  money,
  notInPast,
  plausibleDate,
  required,
} from '../../../../shared/validators';
import { EditorActions } from '../../components/editor-actions';
import { RecordCard } from '../../components/record-card';
import { StepHeader } from '../../components/step-header';
import { StepNavigation } from '../../components/step-navigation';
import {
  ExpenseCategory,
  ExpenseFrequency,
  ExpenseType,
  RecurringExpense,
  RecurringExpenseRequest,
} from '../../models/onboarding.models';
import {
  EXPENSE_CATEGORIES,
  EXPENSE_FREQUENCY_LABELS,
  EXPENSE_TYPES,
} from '../../models/onboarding-options';
import { summarizeExpense } from '../../models/record-summaries';
import { monthlyTotal } from '../../services/onboarding.store';
import { RecordStep } from '../record-step';

@Component({
  selector: 'app-recurring-expenses-step',
  imports: [
    ReactiveFormsModule,
    Field,
    FieldControl,
    DateInput,
    MoneyField,
    ChoiceGroup,
    Icon,
    EditorActions,
    RecordCard,
    StepHeader,
    StepNavigation,
  ],
  host: { class: 'step' },
  templateUrl: './recurring-expenses-step.html',
})
export class RecurringExpensesStep extends RecordStep<RecurringExpense, RecurringExpenseRequest> {
  readonly step = 'expenses';

  protected readonly records = this.store.recurringExpenses;
  protected readonly summarize = summarizeExpense;
  protected readonly categories = Object.values(ExpenseCategory).map((value) => ({
    value,
    ...EXPENSE_CATEGORIES[value],
  }));
  protected readonly frequencies = Object.values(ExpenseFrequency).map((value) => ({
    value,
    label: EXPENSE_FREQUENCY_LABELS[value],
  }));
  protected readonly expenseTypes = EXPENSE_TYPES;
  protected readonly total = computed(() => monthlyTotal(this.records.items()));

  protected readonly form = inject(NonNullableFormBuilder).group({
    expenseName: ['', [required('Please name this expense'), maxLength(100)]],
    category: [ExpenseCategory.Other],
    amount: ['', [required('Please enter an amount'), money()]],
    frequency: [ExpenseFrequency.Monthly],
    nextDueDate: ['', [plausibleDate(), notInPast(() => this.editing()?.nextDueDate ?? null)]],
    expenseType: [ExpenseType.Fixed],
  });

  protected addCategory(category: ExpenseCategory): void {
    const { label, suggestedType } = EXPENSE_CATEGORIES[category];
    this.add({
      category,
      expenseName: category === ExpenseCategory.Other ? '' : label,
      expenseType: suggestedType,
    });
  }

  protected toForm(expense: RecurringExpense) {
    return {
      ...expense,
      amount: expense.amount.toFixed(2),
      nextDueDate: expense.nextDueDate ?? '',
    };
  }

  protected toRequest(saved: RecurringExpense | null): RecurringExpenseRequest {
    const value = this.form.getRawValue();
    return {
      expenseName: value.expenseName.trim(),
      category: value.category,
      amount: parseMoney(value.amount)!,
      frequency: value.frequency,
      nextDueDate: value.nextDueDate || null,
      expenseType: value.expenseType,
      currency: saved?.currency ?? 'CAD',
    };
  }
}
