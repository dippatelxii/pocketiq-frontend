import type { PROVINCES } from './onboarding-options';

/** Mirrors the DTOs in the backend's com.pocketiq.dto and com.pocketiq.enums packages. */

export enum FundingSourceType {
  FamilySupport = 'FAMILY_SUPPORT',
  EducationLoan = 'EDUCATION_LOAN',
  Gic = 'GIC',
  PersonalSavings = 'PERSONAL_SAVINGS',
  PartTimeJob = 'PART_TIME_JOB',
  Scholarship = 'SCHOLARSHIP',
  Other = 'OTHER',
}

export enum FundingFrequency {
  OneTime = 'ONE_TIME',
  Weekly = 'WEEKLY',
  Biweekly = 'BIWEEKLY',
  Monthly = 'MONTHLY',
  Yearly = 'YEARLY',
  Irregular = 'IRREGULAR',
}

export enum AccountType {
  Chequing = 'CHEQUING',
  Savings = 'SAVINGS',
  Other = 'OTHER',
}

export enum ExpenseCategory {
  Rent = 'RENT',
  Groceries = 'GROCERIES',
  Transportation = 'TRANSPORTATION',
  Phone = 'PHONE',
  Utilities = 'UTILITIES',
  Internet = 'INTERNET',
  Subscriptions = 'SUBSCRIPTIONS',
  Insurance = 'INSURANCE',
  Other = 'OTHER',
}

export enum ExpenseFrequency {
  Weekly = 'WEEKLY',
  Biweekly = 'BIWEEKLY',
  Monthly = 'MONTHLY',
  Yearly = 'YEARLY',
}

export enum ExpenseType {
  Fixed = 'FIXED',
  Variable = 'VARIABLE',
}

export enum ReviewFrequency {
  Weekly = 'WEEKLY',
  Biweekly = 'BIWEEKLY',
  Monthly = 'MONTHLY',
}

export type Province = keyof typeof PROVINCES;

/** Fields the backend adds to everything it saves. */
export interface SavedRecord {
  id: number;
  createdAt: string;
  updatedAt: string;
}

export interface StudentProfileRequest {
  institutionName: string;
  province: Province;
  programName: string;
  programStartDate: string | null;
  expectedGraduationDate: string | null;
  internationalStudent: boolean | null;
  primaryFinancialGoal: string | null;
  reviewFrequency: ReviewFrequency | null;
}
export interface StudentProfile extends StudentProfileRequest, SavedRecord {}

export interface FundingSourceRequest {
  sourceType: FundingSourceType;
  description: string | null;
  estimatedAmount: number | null;
  currency: string;
  frequency: FundingFrequency | null;
  nextExpectedDate: string | null;
  isRecurring: boolean;
  notes: string | null;
}
export interface FundingSource extends FundingSourceRequest, SavedRecord {}

export interface BankAccountRequest {
  accountName: string;
  institutionName: string;
  accountType: AccountType;
  currentBalance: number;
  currency: string;
}
export interface BankAccount extends BankAccountRequest, SavedRecord {
  balanceUpdatedAt: string;
}

export interface RecurringExpenseRequest {
  expenseName: string;
  category: ExpenseCategory;
  amount: number;
  frequency: ExpenseFrequency;
  nextDueDate: string | null;
  expenseType: ExpenseType;
  currency: string;
}
export interface RecurringExpense extends RecurringExpenseRequest, SavedRecord {}

export interface UpcomingPaymentRequest {
  paymentName: string;
  amount: number;
  dueDate: string;
  currency: string;
  isPaid: boolean;
  notes: string | null;
}
export interface UpcomingPayment extends UpcomingPaymentRequest, SavedRecord {}

export interface OnboardingStatus {
  onboardingCompleted: boolean;
  onboardingCompletedAt: string | null;
  /** What is still needed, mapped to a message for the student. */
  missingRequirements: Record<string, string>;
}

export interface OnboardingOverview {
  status: OnboardingStatus;
  profile: StudentProfile | null;
  fundingSources: FundingSource[];
  bankAccounts: BankAccount[];
  recurringExpenses: RecurringExpense[];
  upcomingPayments: UpcomingPayment[];
}
