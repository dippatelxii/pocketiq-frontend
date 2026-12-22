
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { finalize } from 'rxjs';

interface StatementTransaction {
  id: number;
  date: string | null;
  description: string | null;
  withdrawals: number | null;
  deposits: number | null;
  balance: number | null;
  category?: string;
  categorySource?: string;
  excludedFromSpending?: boolean;
  editCategory?: string;
  editExcluded?: boolean;
}

interface StatementHistoryItem {
  id: number;
  bankCode: string;
  openingBalance: number | null;
  totalDeposits: number | null;
  totalWithdrawals: number | null;
  closingBalance: number | null;
  parseStatus: string;
  warnings: string | null;
  skippedActivityRows: number;
  uploadedAt: string;
  transactionCount: number;
  transactions: StatementTransaction[];
}

interface BankComparison {
  bankCode: string;
  statementCount: number;
  transactionCount: number;
  deposits: number;
  withdrawals: number;
  netFlow: number;
  latestClosingBalance: number | null;
  latestUploadedAt: string;
  spendShare: number;
}

@Component({
  selector: 'app-statements',
  standalone: true,
  imports: [
    CommonModule,
    CurrencyPipe,
    DatePipe,
    FormsModule
  ],
  templateUrl: './statements.html',
  styleUrl: './statements.scss'
})
export class Statements implements OnInit {

  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  private readonly apiUrl = 'http://localhost:8080/api/statements';

  statements: StatementHistoryItem[] = [];

  loading = true;
  error = '';

  expanded = new Set<number>();
  search = '';
  historyExpanded = false;
  readonly categories = ['RENT','GROCERIES','TRANSPORTATION','PHONE','UTILITIES','INTERNET','SUBSCRIPTIONS','INSURANCE','OTHER'];
  ruleKeyword = '';
  ruleCategory = 'RENT';
  applyRuleExisting = true;
  ruleMessage = '';
  analytics: any[] = [];
  analyticsWarning = '';

  ngOnInit(): void {
    this.load();
    this.loadAnalytics();
  }

  load(): void {
    this.loading = true;
    this.error = '';

    this.cdr.markForCheck();

    this.http.get<unknown>(this.apiUrl).pipe(

      finalize(() => {
        this.loading = false;
        this.cdr.markForCheck();
      })

    ).subscribe({

      next: response => {

        console.log('Statements API response:', response);

        const rows = this.extractStatements(response);

        if (rows === null) {
          this.statements = [];

          this.error =
            'The server responded, but the statement data was not in the expected format.';

          this.cdr.markForCheck();
          return;
        }

        this.statements = rows;
        this.statements.forEach(st => (st.transactions || []).forEach(tx => { tx.editCategory = tx.category || 'OTHER'; tx.editExcluded = !!tx.excludedFromSpending; }));

        console.log('Statements loaded:', this.statements);
        console.log('Statement count:', this.statements.length);
        console.log('Transaction count:', this.transactionCount);
        console.log('Activity rows:', this.activityRows.length);
        console.log('Bank comparisons:', this.bankComparisons);

        this.cdr.markForCheck();
      },

      error: err => {

        this.statements = [];

        this.error = err?.status === 401
          ? 'Your session has expired. Please sign in again.'
          : err?.status === 0
            ? 'Could not reach the statements service. Check that the backend is running and that CORS is configured.'
            : `Unable to load statement history (HTTP ${err?.status ?? 'unknown'}). Please retry.`;

        console.error('Failed to load statement history:', err);

        this.cdr.markForCheck();
      }

    });
  }

  loadAnalytics(): void {
    this.http.get<any>(`${this.apiUrl}/analytics`).subscribe({next: r => { this.analytics = r?.categories ?? []; this.analyticsWarning = r?.coverageWarning ?? ''; this.cdr.markForCheck(); }, error: () => { this.analytics = []; }});
  }

  saveCategory(tx: StatementTransaction): void {
    const category = tx.editCategory || tx.category || 'OTHER';
    this.http.patch<any>(`${this.apiUrl}/transactions/${tx.id}/category`, { category, excludeFromSpending: !!tx.editExcluded }).subscribe({
      next: () => { tx.category = category; tx.categorySource = 'USER'; tx.excludedFromSpending = !!tx.editExcluded; this.loadAnalytics(); this.ruleMessage = 'Transaction category saved.'; this.cdr.markForCheck(); },
      error: e => { this.ruleMessage = e?.error?.message || 'Could not save this transaction.'; this.cdr.markForCheck(); }
    });
  }

  saveRule(): void {
    if (!this.ruleKeyword.trim()) { this.ruleMessage = 'Enter a description keyword first.'; return; }
    this.http.post<any>(`${this.apiUrl}/rules`, { keyword: this.ruleKeyword.trim(), category: this.ruleCategory, applyExisting: this.applyRuleExisting }).subscribe({
      next: () => { this.ruleMessage = `Rule saved: descriptions containing “${this.ruleKeyword}” will be categorised as ${this.ruleCategory}.`; this.ruleKeyword = ''; this.load(); this.loadAnalytics(); },
      error: e => { this.ruleMessage = e?.error?.message || 'Could not save the rule.'; }
    });
  }

  /**
   * Supports both a direct array response and common API response wrappers.
   */
  private extractStatements(
    response: unknown
  ): StatementHistoryItem[] | null {

    if (Array.isArray(response)) {
      return response as StatementHistoryItem[];
    }

    if (response && typeof response === 'object') {

      const payload = response as {
        data?: unknown;
        statements?: unknown;
        content?: unknown;
      };

      if (Array.isArray(payload.data)) {
        return payload.data as StatementHistoryItem[];
      }

      if (Array.isArray(payload.statements)) {
        return payload.statements as StatementHistoryItem[];
      }

      if (Array.isArray(payload.content)) {
        return payload.content as StatementHistoryItem[];
      }
    }

    return null;
  }

  get filteredStatements(): StatementHistoryItem[] {

    const q = this.search.trim().toLowerCase();

    if (!q) {
      return this.statements;
    }

    return this.statements.filter(statement =>
      `${statement.bankCode} ${statement.parseStatus} ${statement.id}`
        .toLowerCase()
        .includes(q)
    );
  }

  toggle(id: number): void {

    if (this.expanded.has(id)) {
      this.expanded.delete(id);
    } else {
      this.expanded.add(id);
    }

    this.cdr.markForCheck();
  }

  /**
   * Exclude balance-summary rows because they are not actual transactions.
   */
  private isActivity(tx: StatementTransaction): boolean {

    const description = (tx.description ?? '')
      .trim()
      .toLowerCase();

    return !/^(opening|closing|available|beginning|ending) balance\b/.test(description)
      && !/^total (deposits|withdrawals|credits|debits)\b/.test(description);
  }

  private get activityRows(): Array<{
    statement: StatementHistoryItem;
    tx: StatementTransaction;
  }> {

    return this.statements.flatMap(statement =>
      (statement.transactions ?? [])
        .filter(tx => this.isActivity(tx))
        .map(tx => ({
          statement,
          tx
        }))
    );
  }

  get reportDeposits(): number {

    return this.activityRows.reduce(
      (sum, row) => sum + Math.max(0, row.tx.deposits ?? 0),
      0
    );
  }

  get reportWithdrawals(): number {

    return this.activityRows.reduce(
      (sum, row) => sum + Math.max(0, row.tx.withdrawals ?? 0),
      0
    );
  }

  get reportNetFlow(): number {
    return this.reportDeposits - this.reportWithdrawals;
  }

  get transactionCount(): number {
    return this.activityRows.length;
  }

  get bankCount(): number {

    return new Set(
      this.statements.map(statement => statement.bankCode)
    ).size;
  }

  get totalSpendDays(): number {

    return new Set(
      this.activityRows
        .filter(row => (row.tx.withdrawals ?? 0) > 0)
        .map(row => row.tx.date)
        .filter(Boolean)
    ).size;
  }

  get periodLabel(): string {

    const dates = this.activityRows
      .map(row => row.tx.date)
      .filter((date): date is string => !!date)
      .sort();

    if (!dates.length) {
      return 'No dated transactions';
    }

    return `${dates[0]} – ${dates[dates.length - 1]}`;
  }

  get largestExpense(): {
    description: string;
    amount: number;
    bankCode: string;
  } | null {

    const rows = this.activityRows
      .filter(row => (row.tx.withdrawals ?? 0) > 0)
      .sort(
        (a, b) =>
          (b.tx.withdrawals ?? 0) - (a.tx.withdrawals ?? 0)
      );

    if (!rows.length) {
      return null;
    }

    return {
      description: rows[0].tx.description || 'Unlabelled transaction',
      amount: rows[0].tx.withdrawals ?? 0,
      bankCode: rows[0].statement.bankCode
    };
  }

  get bankComparisons(): BankComparison[] {

    const groups = new Map<string, StatementHistoryItem[]>();

    for (const statement of this.statements) {

      const rows = groups.get(statement.bankCode) ?? [];

      rows.push(statement);

      groups.set(statement.bankCode, rows);
    }

    const result = [...groups.entries()].map(
      ([bankCode, records]) => {

        const rows = records.flatMap(statement =>
          (statement.transactions ?? [])
            .filter(tx => this.isActivity(tx))
            .map(tx => ({
              statement,
              tx
            }))
        );

        const deposits = rows.reduce(
          (sum, row) =>
            sum + Math.max(0, row.tx.deposits ?? 0),
          0
        );

        const withdrawals = rows.reduce(
          (sum, row) =>
            sum + Math.max(0, row.tx.withdrawals ?? 0),
          0
        );

        const latest = [...records].sort(
          (a, b) =>
            Date.parse(b.uploadedAt) - Date.parse(a.uploadedAt)
        )[0];

        return {
          bankCode,
          statementCount: records.length,
          transactionCount: rows.length,
          deposits,
          withdrawals,
          netFlow: deposits - withdrawals,
          latestClosingBalance: latest?.closingBalance ?? null,
          latestUploadedAt: latest?.uploadedAt ?? '',
          spendShare: 0
        };
      }
    );

    const totalSpend = result.reduce(
      (sum, bank) => sum + bank.withdrawals,
      0
    );

    return result
      .map(bank => ({
        ...bank,
        spendShare: totalSpend > 0
          ? bank.withdrawals / totalSpend * 100
          : 0
      }))
      .sort((a, b) => b.withdrawals - a.withdrawals);
  }

  get hasReportData(): boolean {
    return this.activityRows.length > 0;
  }

  get maxBankSpend(): number {

    return Math.max(
      1,
      ...this.bankComparisons.map(bank => bank.withdrawals)
    );
  }

  money(value: number | null): number {
    return value ?? 0;
  }
}
