
export interface CurrencyTotal {
  currency: string;
  amount: number;
}

export interface DashboardStudent {
  firstName: string;
  lastName: string;
  institutionName: string;
  programName: string;
  financialGoal: string;
  reviewFrequency: string;
}

export interface DashboardAccount {
  id: number;
  accountName: string;
  institutionName: string;
  accountType: string;
  balance: number;
  currency: string;
  balanceUpdatedAt: string | null;
}

export interface DashboardFundingSource {
  id: number;
  name: string;
  sourceType: string;
  amount: number | null;
  currency: string;
  frequency: string | null;
  recurring: boolean;
  nextExpectedDate: string | null;
}

export interface DashboardRecurringExpense {
  id: number;
  name: string;
  category: string;
  amount: number;
  currency: string;
  frequency: string;
  expenseType: string;
  nextDueDate: string | null;
}

export interface DashboardUpcomingPayment {
  id: number;
  name: string;
  amount: number;
  currency: string;
  dueDate: string;
  paid: boolean;
}

export interface DashboardData {
  student: DashboardStudent;
  accounts: DashboardAccount[];
  balancesByCurrency: CurrencyTotal[];
  fundingSources: DashboardFundingSource[];
  recurringExpenses: DashboardRecurringExpense[];
  upcomingPayments: DashboardUpcomingPayment[];
  monthlyExpenseTotals: CurrencyTotal[];
  recurringIncomeTotals: CurrencyTotal[];
}
