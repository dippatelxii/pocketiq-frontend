
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { DashboardService } from '../../core/services/dashboard.service';

import {
  DashboardData,
  CurrencyTotal
} from '../../core/models/dashboard.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {

  private dashboardService = inject(DashboardService);
  private cdr = inject(ChangeDetectorRef);

  dashboard: DashboardData | null = null;

  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadDashboard();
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
}
