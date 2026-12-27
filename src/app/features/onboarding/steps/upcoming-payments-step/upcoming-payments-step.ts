import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';

import { DateInput } from '../../../../shared/date-input';
import { Field, FieldControl } from '../../../../shared/field';
import { Icon } from '../../../../shared/icon';
import { parseMoney } from '../../../../shared/money';
import { MoneyField } from '../../../../shared/money-field';
import {
  maxLength,
  money,
  notInPast,
  plausibleDate,
  required,
} from '../../../../shared/validators';
import { EditorActions } from '../../components/editor-actions';
import { RecordCard } from '../../components/record-card';
import { StepHeader } from '../../components/step-header';
import { StepNavigation } from '../../components/step-navigation';
import { UpcomingPayment, UpcomingPaymentRequest } from '../../models/onboarding.models';
import { PAYMENT_SUGGESTIONS } from '../../models/onboarding-options';
import { summarizePayment } from '../../models/record-summaries';
import { RecordStep } from '../record-step';

@Component({
  selector: 'app-upcoming-payments-step',
  imports: [
    ReactiveFormsModule,
    Field,
    FieldControl,
    DateInput,
    MoneyField,
    Icon,
    EditorActions,
    RecordCard,
    StepHeader,
    StepNavigation,
  ],
  host: { class: 'step' },
  templateUrl: './upcoming-payments-step.html',
  styles: `
    .status {
      display: inline-block;
      margin-top: 0.4rem;
      padding: 0.15rem 0.7rem;
      border-radius: 999px;
      background: var(--coin-soft);
      color: var(--coin-ink);
      font-size: 0.875rem;
      font-weight: 650;
    }
    .status.paid {
      background: var(--primary-soft);
      color: var(--primary-strong);
    }
    .btn {
      margin-left: 0.25rem;
    }
  `,
})
export class UpcomingPaymentsStep extends RecordStep<UpcomingPayment, UpcomingPaymentRequest> {
  readonly step = 'payments';

  protected readonly records = this.store.upcomingPayments;
  protected readonly summarize = summarizePayment;
  protected readonly suggestions = PAYMENT_SUGGESTIONS;

  protected readonly form = inject(NonNullableFormBuilder).group({
    paymentName: ['', [required('Please name this payment'), maxLength(100)]],
    amount: ['', [required('Please enter an amount'), money()]],
    dueDate: [
      '',
      [
        required('Please select the due date'),
        plausibleDate(),
        notInPast(() => this.editing()?.dueDate ?? null),
      ],
    ],
    notes: ['', maxLength(1000)],
  });

  protected togglePaid({ id, createdAt, updatedAt, ...payment }: UpcomingPayment): void {
    this.changeList(this.records.update(id, { ...payment, isPaid: !payment.isPaid }));
  }

  protected toForm(payment: UpcomingPayment) {
    return { ...payment, amount: payment.amount.toFixed(2), notes: payment.notes ?? '' };
  }

  protected toRequest(saved: UpcomingPayment | null): UpcomingPaymentRequest {
    const value = this.form.getRawValue();
    return {
      paymentName: value.paymentName.trim(),
      amount: parseMoney(value.amount)!,
      dueDate: value.dueDate,
      currency: saved?.currency ?? 'CAD',
      isPaid: saved?.isPaid ?? false,
      notes: value.notes.trim() || null,
    };
  }
}
