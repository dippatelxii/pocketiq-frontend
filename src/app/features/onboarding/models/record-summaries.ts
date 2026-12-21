import { formatDate } from '../../../shared/dates';
import { formatMoney } from '../../../shared/money';
import {
  AccountType,
  BankAccount,
  FundingSource,
  RecurringExpense,
  UpcomingPayment,
} from './onboarding.models';
import {
  ACCOUNT_TYPES,
  EXPENSE_CATEGORIES,
  EXPENSE_FREQUENCY_LABELS,
  FUNDING_FREQUENCY_LABELS,
  FUNDING_OPTIONS,
} from './onboarding-options';

/** How one saved record reads on its card and on the review page. */
export interface RecordSummary {
  icon: string;
  title: string;
  detail: string;
  amount: string;
}

const join = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' · ');

export function summarizeFunding(source: FundingSource): RecordSummary {
  const option = FUNDING_OPTIONS[source.sourceType];
  const date = source.nextExpectedDate && formatDate(source.nextExpectedDate);
  const frequency =
    source.frequency &&
    (option.frequency?.choices.find(({ value }) => value === source.frequency)?.label ??
      FUNDING_FREQUENCY_LABELS[source.frequency]);

  return {
    icon: option.icon,
    title: source.description || option.label,
    detail: join(
      source.description && option.label,
      frequency,
      date ? `Expected ${date}` : option.asksAvailability && 'Available now',
    ),
    amount:
      source.estimatedAmount === null
        ? 'Amount not added'
        : formatMoney(source.estimatedAmount, source.currency),
  };
}

export function summarizeAccount(account: BankAccount): RecordSummary {
  const type = ACCOUNT_TYPES.find(({ value }) => value === account.accountType);
  return {
    icon: account.accountType === AccountType.Savings ? 'piggy-bank' : 'landmark',
    title: account.accountName,
    detail: join(account.institutionName, type?.label),
    amount: formatMoney(account.currentBalance, account.currency),
  };
}

export function summarizeExpense(expense: RecurringExpense): RecordSummary {
  return {
    icon: EXPENSE_CATEGORIES[expense.category].icon,
    title: expense.expenseName,
    detail: join(
      EXPENSE_FREQUENCY_LABELS[expense.frequency],
      expense.expenseType === 'FIXED' ? 'Fixed' : 'Variable',
      expense.nextDueDate && `Next due ${formatDate(expense.nextDueDate)}`,
    ),
    amount: formatMoney(expense.amount, expense.currency),
  };
}

export function summarizePayment(payment: UpcomingPayment): RecordSummary {
  return {
    icon: 'calendar-days',
    title: payment.paymentName,
    detail: `Due ${formatDate(payment.dueDate)}`,
    amount: formatMoney(payment.amount, payment.currency),
  };
}
