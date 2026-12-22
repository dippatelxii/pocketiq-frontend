
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { DashboardService } from '../../core/services/dashboard.service';
import { AuthService } from '../../core/services/auth.service';

import {
  DashboardData,
  CurrencyTotal
} from '../../core/models/dashboard.model';

interface StatementUploadResponse {
  inserted: boolean;
  statementId: number | null;
  bankCode: string;
  status: string;
  insertedTransactions: number;
  skippedActivityRows: number;
  warnings: string[];
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {

  private dashboardService = inject(DashboardService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);
  private authService = inject(AuthService);

  dashboard: DashboardData | null = null;

  loading = true;
  errorMessage = '';
  
  private statementHttp = inject(HttpClient);
  // Match the base URL / proxy path used in dashboard.service.ts
  private readonly statementUploadUrl = 'http://localhost:8080/api/statements/upload';
  private readonly maxStatementSizeBytes = 10 * 1024 * 1024;

  isUploadingStatement = false;
  statementUploadMessage = '';
  statementUploadError = '';
  lastUploadedStatementId: number | null = null;

  goToInsights(dialog: HTMLDialogElement): void {
    const queryParams = this.lastUploadedStatementId
      ? { statementId: this.lastUploadedStatementId }
      : undefined;

    this.router.navigate(['/insights'], { queryParams })
      .then((navigated) => {
        if (navigated) {
          dialog.close();
        } else {
          this.statementUploadError =
            'Navigation to /insights was blocked or redirected. Check app.routes.ts.';
          this.cdr.markForCheck();
        }
      })
      .catch((err) => {
        console.error('Insights navigation failed:', err);
        this.statementUploadError =
          'Route /insights is not registered in app.routes.ts.';
        this.cdr.markForCheck();
      });
  }

  ngOnInit(): void {
    this.loadDashboard();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login'], { replaceUrl: true });
  }

  loadDashboard(): void {

    this.loading = true;
    this.errorMessage = '';

    this.cdr.markForCheck();

    this.dashboardService.getDashboard().subscribe({

      next: (data) => {

        console.log('Dashboard API response:', data);

        this.dashboard = data;
        this.loading = false;

        // Notify Angular that the view needs updating
        this.cdr.markForCheck();

      },

      error: (error) => {

        console.error('Dashboard loading failed:', error);

        this.errorMessage =
          'Unable to load your dashboard. Please try again.';

        this.loading = false;

        this.cdr.markForCheck();

      }

    });
  }

  get upcomingPaymentTotals(): CurrencyTotal[] {

    if (!this.dashboard) {
      return [];
    }

    const totals = new Map<string, number>();

    for (const payment of this.dashboard.upcomingPayments) {

      totals.set(
        payment.currency,
        (totals.get(payment.currency) ?? 0) + payment.amount
      );

    }

    return Array.from(totals, ([currency, amount]) => ({
      currency,
      amount
    }));
  }

  uploadStatement(
    bankValue: string,
    file: File | null,
    bankInput: HTMLInputElement,
    fileInput: HTMLInputElement
  ): void {
    this.statementUploadMessage = '';
    this.statementUploadError = '';
    this.lastUploadedStatementId = null;

    const bank = bankValue.trim();
    if (!bank) {
      this.statementUploadError = 'Please select a bank from the list.';
      this.cdr.markForCheck();
      return;
    }

    if (!file) {
      this.statementUploadError = 'Please attach a PDF statement.';
      this.cdr.markForCheck();
      return;
    }

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      this.statementUploadError = 'Only PDF bank statements (.pdf) are supported.';
      fileInput.value = '';
      this.cdr.markForCheck();
      return;
    }

    if (file.size > this.maxStatementSizeBytes) {
      this.statementUploadError = 'File exceeds the 10 MB limit.';
      fileInput.value = '';
      this.cdr.markForCheck();
      return;
    }

    const formData = new FormData();
    formData.append('bank', bank);
    formData.append('file', file);

    this.isUploadingStatement = true;
    this.cdr.markForCheck();

    this.statementHttp.post<StatementUploadResponse>(this.statementUploadUrl, formData).subscribe({
      next: (res) => {
        this.isUploadingStatement = false;
        this.statementUploadMessage =
          `Saved ${res.insertedTransactions} transaction(s) for ${res.bankCode} (${res.status}).`;
        this.lastUploadedStatementId = res.statementId;
        bankInput.value = '';
        fileInput.value = '';
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.isUploadingStatement = false;
        if (err?.status === 401) {
          this.statementUploadError = 'Please sign in again before uploading a statement.';
        } else if (err?.error?.status === 'Incorrect Bank & Statement Configuration') {
          this.statementUploadError = 'Incorrect Bank & Statement Configuration';
        } else if (err?.error?.message) {
          this.statementUploadError = err.error.message;
        } else if (Array.isArray(err?.error?.warnings) && err.error.warnings.length > 0) {
          this.statementUploadError = `Statement could not be parsed (${err.error.warnings[0]}). Nothing was saved.`;
        } else {
          this.statementUploadError = 'Unable to upload and parse statement right now.';
        }
        this.cdr.markForCheck();
      }
    });
  }

}
