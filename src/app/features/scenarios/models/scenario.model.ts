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

export interface ScenarioSimulationResponse {
  title: string;
  scenarioAmount: number;
  currency: string;
  projectionStart: string;
  projectionEnd: string;
  startingAccessibleBalance: number;
  protectedReserve: number;
  dataWarnings: string[];
  plans: ScenarioPlan[];
}
