import {
  AccountType,
  ExpenseCategory,
  ExpenseFrequency,
  ExpenseType,
  FundingFrequency,
  FundingSourceType,
  ReviewFrequency,
} from './onboarding.models';

/** Everything students can choose from, with the wording and icons they see. */

export const PROVINCES = {
  ALBERTA: 'Alberta',
  BRITISH_COLUMBIA: 'British Columbia',
  MANITOBA: 'Manitoba',
  NEW_BRUNSWICK: 'New Brunswick',
  NEWFOUNDLAND_AND_LABRADOR: 'Newfoundland and Labrador',
  NORTHWEST_TERRITORIES: 'Northwest Territories',
  NOVA_SCOTIA: 'Nova Scotia',
  NUNAVUT: 'Nunavut',
  ONTARIO: 'Ontario',
  PRINCE_EDWARD_ISLAND: 'Prince Edward Island',
  QUEBEC: 'Quebec',
  SASKATCHEWAN: 'Saskatchewan',
  YUKON: 'Yukon',
} as const;

export const FUNDING_FREQUENCY_LABELS: Record<FundingFrequency, string> = {
  [FundingFrequency.OneTime]: 'One time',
  [FundingFrequency.Weekly]: 'Every week',
  [FundingFrequency.Biweekly]: 'Every two weeks',
  [FundingFrequency.Monthly]: 'Every month',
  [FundingFrequency.Yearly]: 'Every year',
  [FundingFrequency.Irregular]: 'No fixed schedule',
};

export interface FundingOption {
  label: string;
  icon: string;
  amountLabel: string;
  /** Left out when the question makes no sense for this source. */
  frequency?: { label: string; choices: { value: FundingFrequency; label: string }[] };
  dateLabel?: string;
  /** Asks whether the money is available now, and for the date only when it is not. */
  asksAvailability?: boolean;
  /** Lets students skip the availability question when the release date is unknown. */
  availabilityOptional?: boolean;
  descriptionPlaceholder: string;
}

const frequencies = (...values: FundingFrequency[]) =>
  values.map((value) => ({ value, label: FUNDING_FREQUENCY_LABELS[value] }));

export const FUNDING_OPTIONS: Record<FundingSourceType, FundingOption> = {
  [FundingSourceType.FamilySupport]: {
    label: 'Family support',
    icon: 'users',
    amountLabel: 'About how much do you receive each time?',
    frequency: {
      label: 'How often do you receive it?',
      choices: frequencies(
        FundingFrequency.OneTime,
        FundingFrequency.Weekly,
        FundingFrequency.Biweekly,
        FundingFrequency.Monthly,
        FundingFrequency.Yearly,
        FundingFrequency.Irregular,
      ),
    },
    dateLabel: 'When is the next transfer?',
    descriptionPlaceholder: 'Mom and Dad',
  },
  [FundingSourceType.EducationLoan]: {
    label: 'Education loan',
    icon: 'book-open',
    amountLabel: 'About how much is the loan?',
    frequency: {
      label: 'How is it paid out?',
      choices: [
        { value: FundingFrequency.OneTime, label: 'In one payment' },
        { value: FundingFrequency.Irregular, label: 'In several payments' },
      ],
    },
    dateLabel: 'When will the money be available?',
    descriptionPlaceholder: 'Bank student loan',
  },
  [FundingSourceType.Gic]: {
    label: 'GIC',
    icon: 'vault',
    amountLabel: 'About how much is in your GIC?',
    dateLabel: 'When do you expect it to be released?',
    asksAvailability: true,
    availabilityOptional: true,
    descriptionPlaceholder: 'Study permit GIC',
  },
  [FundingSourceType.PersonalSavings]: {
    label: 'Personal savings',
    icon: 'piggy-bank',
    amountLabel: 'About how much do you have available?',
    descriptionPlaceholder: 'Savings from home',
  },
  [FundingSourceType.PartTimeJob]: {
    label: 'Part-time job',
    icon: 'briefcase',
    amountLabel: 'About how much do you earn each payday?',
    frequency: {
      label: 'How often are you paid?',
      choices: frequencies(
        FundingFrequency.Weekly,
        FundingFrequency.Biweekly,
        FundingFrequency.Monthly,
      ),
    },
    dateLabel: 'When is your next payday?',
    descriptionPlaceholder: 'Campus library',
  },
  [FundingSourceType.Scholarship]: {
    label: 'Scholarship',
    icon: 'award',
    amountLabel: 'How much is the scholarship?',
    frequency: {
      label: 'How often is it paid?',
      choices: frequencies(
        FundingFrequency.OneTime,
        FundingFrequency.Monthly,
        FundingFrequency.Yearly,
        FundingFrequency.Irregular,
      ),
    },
    dateLabel: 'When do you expect the next payment?',
    descriptionPlaceholder: 'Entrance award',
  },
  [FundingSourceType.Other]: {
    label: 'Something else',
    icon: 'circle-ellipsis',
    amountLabel: 'About how much is it?',
    frequency: {
      label: 'How often do you receive it?',
      choices: frequencies(
        FundingFrequency.OneTime,
        FundingFrequency.Weekly,
        FundingFrequency.Biweekly,
        FundingFrequency.Monthly,
        FundingFrequency.Yearly,
        FundingFrequency.Irregular,
      ),
    },
    dateLabel: 'When do you expect it next?',
    descriptionPlaceholder: 'Tax refund',
  },
};

export const ACCOUNT_TYPES = [
  { value: AccountType.Chequing, label: 'Chequing' },
  { value: AccountType.Savings, label: 'Savings' },
  { value: AccountType.Other, label: 'Other' },
];

/** The suggested type is only a starting point that the student can change. */
export const EXPENSE_CATEGORIES: Record<
  ExpenseCategory,
  { label: string; icon: string; suggestedType: ExpenseType }
> = {
  [ExpenseCategory.Rent]: { label: 'Rent', icon: 'house', suggestedType: ExpenseType.Fixed },
  [ExpenseCategory.Groceries]: {
    label: 'Groceries',
    icon: 'shopping-cart',
    suggestedType: ExpenseType.Variable,
  },
  [ExpenseCategory.Transportation]: {
    label: 'Transportation',
    icon: 'bus',
    suggestedType: ExpenseType.Fixed,
  },
  [ExpenseCategory.Phone]: { label: 'Phone', icon: 'smartphone', suggestedType: ExpenseType.Fixed },
  [ExpenseCategory.Utilities]: {
    label: 'Utilities',
    icon: 'zap',
    suggestedType: ExpenseType.Variable,
  },
  [ExpenseCategory.Internet]: { label: 'Internet', icon: 'wifi', suggestedType: ExpenseType.Fixed },
  [ExpenseCategory.Subscriptions]: {
    label: 'Subscriptions',
    icon: 'tv',
    suggestedType: ExpenseType.Fixed,
  },
  [ExpenseCategory.Insurance]: {
    label: 'Insurance',
    icon: 'shield',
    suggestedType: ExpenseType.Fixed,
  },
  [ExpenseCategory.Other]: {
    label: 'Something else',
    icon: 'circle-ellipsis',
    suggestedType: ExpenseType.Variable,
  },
};

export const EXPENSE_FREQUENCY_LABELS: Record<ExpenseFrequency, string> = {
  [ExpenseFrequency.Weekly]: 'Every week',
  [ExpenseFrequency.Biweekly]: 'Every two weeks',
  [ExpenseFrequency.Monthly]: 'Every month',
  [ExpenseFrequency.Yearly]: 'Every year',
};

export const EXPENSE_TYPES = [
  { value: ExpenseType.Fixed, label: 'Fixed: about the same each time' },
  { value: ExpenseType.Variable, label: 'Variable: it changes' },
];

export const PAYMENT_SUGGESTIONS = [
  { label: 'Tuition', icon: 'graduation-cap' },
  { label: 'Semester fees', icon: 'book-open' },
  { label: 'Insurance', icon: 'shield' },
  { label: 'Flight tickets', icon: 'plane' },
  { label: 'Accommodation deposit', icon: 'key-round' },
  { label: 'Something else', icon: 'circle-ellipsis', name: '' },
];

/** Saved as text, because the backend stores the primary goal as free text. */
export const FINANCIAL_GOALS = [
  'Understand where my money goes',
  'Know how much I can safely spend',
  'Manage money until my next payment',
  'Save money for tuition',
  'Build an emergency fund',
  'Prepare for unexpected expenses',
  'Manage multiple sources of money',
];

export const REVIEW_FREQUENCIES = [
  { value: ReviewFrequency.Weekly, label: 'Every week' },
  { value: ReviewFrequency.Biweekly, label: 'Every two weeks' },
  { value: ReviewFrequency.Monthly, label: 'Every month' },
];
