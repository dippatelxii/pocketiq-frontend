import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';

interface StatementOption {
  statementId: number;
  bankCode: string;
  status: string;
  periodStart: string | null;
  periodEnd: string | null;
  closingBalance: number | null;
}

interface StatementMeta {
  statementId: number;
  bankCode: string;
  status: string;
  periodStart: string | null;
  periodEnd: string | null;
  totalTransactions: number;
  depositCount: number;
  withdrawalCount: number;
}

interface CashFlowSummary {
  totalDeposits: number;
  totalWithdrawals: number;
  netCashFlow: number;
  savingsRatePct: number | null;
}

interface ReconciliationCheck {
  canReconcile: boolean;
  reconciled: boolean | null;
  statementOpeningBalance: number | null;
  statementClosingBalance: number | null;
  calculatedClosingBalance: number | null;
  variance: number | null;
}

interface BalancePoint {
  date: string;
  balance: number;
}

interface BalanceTrajectory {
  openingBalance: number | null;
  closingBalance: number | null;
  highBalance: number | null;
  highDate: string | null;
  lowBalance: number | null;
  lowDate: string | null;
  netBalanceChange: number | null;
  dailySeries: BalancePoint[];
}

interface IncomeGroup {
  label: string;
  count: number;
  total: number;
  average: number;
  sharePct: number | null;
}

interface IncomeBreakdown {
  payrollOrRecurring: IncomeGroup;
  otherDeposits: IncomeGroup;
}

interface PaymentTypeBreakdown {
  type: string;
  count: number;
  total: number;
  sharePct: number | null;
}

interface TransactionHighlight {
  date: string;
  description: string;
  amount: number;
  sharePct: number | null;
}

interface ExtremeTransactions {
  largestDeposit: TransactionHighlight | null;
  largestWithdrawal: TransactionHighlight | null;
}

interface ConcentrationSummary {
  top3WithdrawalsTotal: number;
  top3WithdrawalsSharePct: number | null;
  peakSpendDate: string | null;
  peakSpendAmount: number;
  peakSpendCount: number;
  peakSpendSharePct: number | null;
}

interface BurnRateSummary {
  periodDays: number;
  avgDailySpend: number;
  avgWithdrawalSize: number;
  inflowToOutflowRatio: number | null;
  estimatedRunwayDays: number | null;
}

interface RecurringCounterparty {
  name: string;
  count: number;
  totalAmount: number;
  averageAmount: number;
}

interface DailyCashFlow {
  date: string;
  deposits: number;
  withdrawals: number;
  net: number;
}

interface ActivityCadence {
  activeDays: number;
  spendDays: number;
  depositDays: number;
  noSpendDays: number;
  biggestGainDate: string | null;
  biggestGainAmount: number | null;
  biggestDropDate: string | null;
  biggestDropAmount: number | null;
  dailySeries: DailyCashFlow[];
}

interface StatementInsightsResponse {
  hasData: boolean;
  availableStatements: StatementOption[];
  statement: StatementMeta | null;
  cashFlow: CashFlowSummary | null;
  reconciliation: ReconciliationCheck | null;
  balanceTrajectory: BalanceTrajectory | null;
  incomeBreakdown: IncomeBreakdown | null;
  spendingByType: PaymentTypeBreakdown[];
  extremes: ExtremeTransactions | null;
  concentration: ConcentrationSummary | null;
  burnRate: BurnRateSummary | null;
  recurringCounterparties: RecurringCounterparty[];
  activityCadence: ActivityCadence | null;
}

interface ChartDot {
  x: number;
  y: number;
  date: string;
  balance: number;
}

@Component({
  selector: 'app-insights',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './insights.html',
  styleUrl: './insights.scss'
})
export class Insights implements OnInit {
  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  // Match the base URL / proxy path used in dashboard.service.ts
  private readonly insightsUrl = 'http://localhost:8080/api/statements/insights';

  data: StatementInsightsResponse | null = null;
  selectedStatementId: number | null = null;
  loading = true;
  errorMessage = '';

  balanceDots: ChartDot[] = [];
  balancePolyline = '';
  balanceAreaPath = '';
  dailyMaxAbsNet = 1;

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const rawId = params.get('statementId');
      const parsed = rawId ? Number(rawId) : NaN;
      this.selectedStatementId = Number.isFinite(parsed) && parsed > 0 ? parsed : null;
      this.loadInsights(this.selectedStatementId);
    });
  }

  onStatementChange(event: Event): void {
    const raw = (event.target as HTMLSelectElement).value;
    const id = Number(raw);
    if (Number.isFinite(id) && id > 0) {
      this.selectedStatementId = id;
      this.loadInsights(id);
    }
  }

  loadInsights(statementId: number | null): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    let params = new HttpParams();
    if (statementId !== null) {
      params = params.set('statementId', String(statementId));
    }

    this.http
      .get<StatementInsightsResponse>(this.insightsUrl, {
        params,
        withCredentials: true,
      })
      .subscribe({
        next: (res) => {
          this.data = res;
          this.selectedStatementId = res.statement?.statementId ?? null;
          this.computeChartGeometry(res);
          this.loading = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Statement insights request failed:', err);
          if (err?.status === 401) {
            this.errorMessage = 'Please sign in again to view your insights.';
          } else if (err?.status === 0) {
            this.errorMessage =
              'Cannot reach http://localhost:8080/api/statements/insights (backend stopped or CORS blocked).';
          } else {
            this.errorMessage =
              err?.error?.message ||
              `Failed to load statement insights (HTTP ${err?.status ?? 'unknown'}).`;
          }
          this.loading = false;
          this.cdr.markForCheck();
        },
    });
  }

  barHeightPct(value: number): number {
    if (this.dailyMaxAbsNet <= 0) {
      return 0;
    }
    return Math.max(4, Math.min(100, (Math.abs(value) / this.dailyMaxAbsNet) * 100));
  }

  private computeChartGeometry(res: StatementInsightsResponse): void {
    const series = res.balanceTrajectory?.dailySeries ?? [];
    this.balanceDots = [];
    this.balancePolyline = '';
    this.balanceAreaPath = '';

    if (series.length > 0) {
      const width = 640;
      const height = 180;
      const padX = 24;
      const padY = 20;
      const values = series.map((p) => p.balance);
      const minVal = Math.min(...values);
      const maxVal = Math.max(...values);
      const range = maxVal - minVal;

      this.balanceDots = series.map((point, idx) => {
        const x = series.length === 1
          ? width / 2
          : padX + (idx / (series.length - 1)) * (width - padX * 2);
        const y = range === 0
          ? height / 2
          : height - padY - ((point.balance - minVal) / range) * (height - padY * 2);
        return { x, y, date: point.date, balance: point.balance };
      });

      this.balancePolyline = this.balanceDots.map((d) => `${d.x.toFixed(1)},${d.y.toFixed(1)}`).join(' ');
      if (this.balanceDots.length > 1) {
        const first = this.balanceDots[0];
        const last = this.balanceDots[this.balanceDots.length - 1];
        this.balanceAreaPath =
          `M ${first.x.toFixed(1)},${(height - padY).toFixed(1)} `
          + this.balanceDots.map((d) => `L ${d.x.toFixed(1)},${d.y.toFixed(1)}`).join(' ')
          + ` L ${last.x.toFixed(1)},${(height - padY).toFixed(1)} Z`;
      }
    }

    const daily = res.activityCadence?.dailySeries ?? [];
    this.dailyMaxAbsNet = daily.reduce((max, d) => Math.max(max, Math.abs(d.net)), 1);
  }
}