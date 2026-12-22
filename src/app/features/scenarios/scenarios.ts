
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize, timeout } from 'rxjs';

import { ScenarioService } from './services/scenario.service';
import {
  ScenarioAccountOption,
  ScenarioPlan,
  ScenarioSimulationResponse,
} from './models/scenario.model';

@Component({
  selector: 'app-scenarios',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './scenarios.html',
  styleUrl: './scenarios.scss',
})
export class Scenarios implements OnInit {
  private readonly scenarioService = inject(ScenarioService);
  private readonly cdr = inject(ChangeDetectorRef);

  title = 'Unexpected university fee';
  amount = 1000;
  dueDate = this.defaultDueDate();
  protectedReserve = 500;
  currency = 'CAD';

  excludedAccountIds: number[] = [];
  accounts: ScenarioAccountOption[] = [];

  contextLoading = true;
  loading = false;
  errorMessage = '';

  result: ScenarioSimulationResponse | null = null;
  selectedPlanId = 'baseline';

  ngOnInit(): void {
    this.scenarioService
      .getContext()
      .pipe(timeout({ first: 30000 }))
      .subscribe({
        next: (context) => {
          this.accounts = context.accounts ?? [];
          this.contextLoading = false;

          this.cdr.markForCheck();
        },
        error: (error) => {
          this.contextLoading = false;
          this.errorMessage =
            'Could not load your accounts. Check that the backend is running and try again.';

          console.error('Scenario context failed:', error);

          this.cdr.markForCheck();
        },
      });
  }

  toggleExcludedAccount(id: number, checked: boolean): void {
    this.excludedAccountIds = checked
      ? [...this.excludedAccountIds, id]
      : this.excludedAccountIds.filter((value) => value !== id);
  }

  get selectedPlan(): ScenarioPlan | undefined {
    return (
      this.result?.plans?.find(
        (plan) => plan.id === this.selectedPlanId
      ) ?? this.result?.plans?.[0]
    );
  }

  getPlanNarrative(plan: ScenarioPlan, data: ScenarioSimulationResponse): string[] {
    const reserveMargin = plan.lowestProjectedBalance - data.protectedReserve;
    const sentences = [
      `Starting with ${data.startingAccessibleBalance.toLocaleString('en-CA', { style: 'currency', currency: data.currency })} in accessible cash, this plan includes the ${data.scenarioAmount.toLocaleString('en-CA', { style: 'currency', currency: data.currency })} ${data.title.toLowerCase()} payment.`,
      `After the payment and all recorded transactions dated on or before the deadline, the projected balance is ${plan.balanceOnDueDate.toLocaleString('en-CA', { style: 'currency', currency: data.currency })}.`,
      `The tightest point in this projection is ${plan.lowestProjectedBalance.toLocaleString('en-CA', { style: 'currency', currency: data.currency })} on ${new Date(`${plan.lowestBalanceDate}T00:00:00`).toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' })}.`,
      reserveMargin >= 0
        ? `That leaves ${reserveMargin.toLocaleString('en-CA', { style: 'currency', currency: data.currency })} above your protected reserve of ${data.protectedReserve.toLocaleString('en-CA', { style: 'currency', currency: data.currency })}; the reserve is maintained in this projection.`
        : `The projected low point is ${Math.abs(reserveMargin).toLocaleString('en-CA', { style: 'currency', currency: data.currency })} below your protected reserve, so this plan needs attention.`,
    ];
    if (plan.variableExpenseReductionPercent > 0) {
      sentences.push(`This option assumes a ${plan.variableExpenseReductionPercent}% reduction in recorded variable expenses, saving an estimated ${plan.estimatedMonthlySavings.toLocaleString('en-CA', { style: 'currency', currency: data.currency })} per month; fixed expenses are unchanged.`);
    } else {
      sentences.push(`This is the baseline plan: it does not reduce any existing expenses, and its projection depends on the dates and amounts currently recorded.`);
    }
    return sentences;
  }

  getAdjustmentTotal(plan: ScenarioPlan, field: 'currentMonthlyAmount' | 'adjustedMonthlyAmount'): number {
    return (plan.variableExpenseAdjustments ?? []).reduce((total, item) => total + Number(item[field] ?? 0), 0);
  }

  runSimulation(): void {
    this.errorMessage = '';
    this.result = null;

    if (
      !this.title.trim() ||
      !this.amount ||
      this.amount <= 0 ||
      !this.dueDate ||
      this.protectedReserve < 0
    ) {
      this.errorMessage =
        'Enter a title, a positive amount, a due date and a valid reserve.';

      this.cdr.markForCheck();
      return;
    }

    this.loading = true;
    this.cdr.markForCheck();

    const request = {
      title: this.title.trim(),
      amount: Number(this.amount),
      dueDate: this.dueDate,
      currency: this.currency,
      protectedReserve: Number(this.protectedReserve),
      excludedAccountIds: this.excludedAccountIds,
    };

    console.log('What-If simulation request:', request);

    this.scenarioService
      .simulate(request)
      .pipe(
        timeout({ first: 30000 }),
        finalize(() => {
          this.loading = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (response) => {
          console.log('What-If simulation response:', response);

          if (
            !response ||
            !Array.isArray(response.plans) ||
            response.plans.length === 0
          ) {
            this.errorMessage =
              'The backend responded, but the simulation result is missing its plans. Check the API response.';

            this.cdr.markForCheck();
            return;
          }

          this.result = response;
          this.selectedPlanId = response.plans[0].id;

          console.log('Result assigned:', this.result);
          console.log('Selected plan:', this.selectedPlan);

          this.cdr.markForCheck();
        },

        error: (error) => {
          console.error('Scenario simulation failed:', error);

          if (error.name === 'TimeoutError') {
            this.errorMessage =
              'The simulation took longer than 30 seconds. Check the backend logs and try again.';
          } else {
            this.errorMessage =
              error?.error?.message ??
              error?.message ??
              'We could not run this simulation. Check the browser console and backend logs.';
          }

          this.cdr.markForCheck();
        },
      });
  }

  trackPlan(_index: number, plan: ScenarioPlan): string {
    return plan.id;
  }

  private defaultDueDate(): string {
    const date = new Date();
    date.setDate(date.getDate() + 21);

    return `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
}
