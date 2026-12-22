export interface ScenarioAccountOption {
  id: number; accountName: string; institutionName: string; accountType: string; balance: number; currency: string;
}
export interface ScenarioContext { accounts: ScenarioAccountOption[]; }

export interface ScenarioSimulationRequest {
  title: string;
  amount: number;
  dueDate: string;
  currency: string;
  protectedReserve: number;
  excludedAccountIds: number[];
  categoryMonthlyTargets: Record<string, number>;
}

export interface ScenarioTimelinePoint {
  date: string;
  description: string;
  kind: 'INCOME' | 'EXPENSE' | 'PAYMENT' | 'SCENARIO';
  amount: number;
  projectedBalance: number;
}

export interface VariableExpenseAdjustment {
  category: string;
  currentMonthlyAmount: number;
  adjustedMonthlyAmount: number;
  monthlySavings: number;
}

export interface ScenarioPlan {
  id: string;
  name: string;
  explanation: string;
  variableExpenseReductionPercent: number;
  estimatedMonthlySavings: number;
  balanceOnDueDate: number;
  lowestProjectedBalance: number;
  lowestBalanceDate: string;
  endingProjectedBalance: number;
  reserveShortfall: number;
  staysAboveReserve: boolean;
  avoidsNegativeBalance: boolean;
  insights: string[];
  variableExpenseAdjustments: VariableExpenseAdjustment[];
  timeline: ScenarioTimelinePoint[];
}

export interface ScenarioSpendingAssumption {
  category: string;
  plannedMonthly: number;
  observedMonthlyAverage: number;
  fixedMonthly: number;
  suggestedVariableMonthly: number;
  selectedVariableMonthly: number;
  transactionCount: number;
  source: string;
}

export interface ScenarioSimulationResponse {
  title: string;
  scenarioAmount: number;
  currency: string;
  projectionStart: string;
  projectionEnd: string;
  startingAccessibleBalance: number;
  protectedReserve: number;
  dataWarnings: string[];
  spendingAssumptions: ScenarioSpendingAssumption[];
  plans: ScenarioPlan[];
}

export interface ScenarioTransactionDetail {
  date: string;
  description: string;
  amount: number;
  bank: string;
}

export interface ScenarioCategoryComparison {
  category: string;
  plannedMonthly: number;
  actualTotal: number;
  actualMonthlyAverage: number;
  monthlyVariance: number;
  transactionCount: number;
  upcomingDueAmount: number;
  upcomingDueDate: string | null;
  comparisonStatus: 'UPCOMING' | 'NO_MATCH' | 'DUE_DATE_UNKNOWN' | 'OBSERVED';
  transactions: ScenarioTransactionDetail[];
}

export interface ScenarioComparison {
  hasStatementData: boolean;
  periodStart: string | null;
  periodEnd: string | null;
  monthsCovered: number;
  coveredDays: number;
  transactionsReviewed: number;
  spendingTransactions: number;
  excludedTransfers: number;
  excludedDuplicateRows: number;
  excludedNonActivityRows: number;
  totalActualSpending: number;
  categories: ScenarioCategoryComparison[];
  notes: string[];
}
