import { Component, computed, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';

import { ChoiceGroup } from '../../../../shared/choice-group';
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
import {
  FundingFrequency,
  FundingSource,
  FundingSourceRequest,
  FundingSourceType,
} from '../../models/onboarding.models';
import { FUNDING_OPTIONS } from '../../models/onboarding-options';
import { summarizeFunding } from '../../models/record-summaries';
import { RecordStep } from '../record-step';

const REGULAR = [
  FundingFrequency.Weekly,
  FundingFrequency.Biweekly,
  FundingFrequency.Monthly,
  FundingFrequency.Yearly,
];

@Component({
  selector: 'app-funding-sources-step',
  imports: [
    ReactiveFormsModule,
    Field,
    FieldControl,
    DateInput,
    MoneyField,
    ChoiceGroup,
    Icon,
    EditorActions,
    RecordCard,
    StepHeader,
    StepNavigation,
  ],
  host: { class: 'step' },
  templateUrl: './funding-sources-step.html',
})
export class FundingSourcesStep extends RecordStep<FundingSource, FundingSourceRequest> {
  readonly step = 'funding';

  protected readonly records = this.store.fundingSources;
  protected readonly summarize = summarizeFunding;
  protected readonly options = Object.values(FundingSourceType).map((type) => ({
    type,
    ...FUNDING_OPTIONS[type],
  }));
  protected readonly availability = [
    { value: 'now', label: "Yes, it's available now" },
    { value: 'later', label: 'Not yet' },
    { value: 'unknown', label: 'I’m not sure yet' },
  ];

  /** The kind of source in the form. It decides which questions are asked. */
  private readonly type = signal(FundingSourceType.Other);
  protected readonly option = computed(() => FUNDING_OPTIONS[this.type()]);

  protected readonly form = inject(NonNullableFormBuilder).group({
    sourceType: [FundingSourceType.Other],
    estimatedAmount: ['', money()],
    currency: ['CAD'],
    frequency: ['' as FundingFrequency | ''],
    available: [
      '',
      (control: AbstractControl) =>
        this.option().asksAvailability && !this.option().availabilityOptional && !control.value ? { required: 'Please choose one' } : null,
    ],
    nextExpectedDate: [
      '',
      [
        plausibleDate(),
        notInPast(() => this.editing()?.nextExpectedDate ?? null),
        (control: AbstractControl) =>
          this.expectedLater()
            ? required('Please select a date. Your best guess is fine')(control)
            : null,
      ],
    ],
    description: ['', maxLength(255)],
  });

  override ngOnInit(): void {
    const { available, nextExpectedDate } = this.form.controls;
    available.valueChanges.subscribe((value) =>
      value !== 'later' ? nextExpectedDate.reset() : nextExpectedDate.updateValueAndValidity(),
    );
    super.ngOnInit();
  }

  protected expectedLater(): boolean {
    return !!this.option().asksAvailability && this.form?.controls.available.value === 'later';
  }

  protected override openEditor(record: FundingSource | null, value: Record<string, unknown>) {
    this.type.set(value['sourceType'] as FundingSourceType);
    super.openEditor(record, value);
  }

  private optionFor(type: FundingSourceType) {
    return FUNDING_OPTIONS[type];
  }

  protected toForm(source: FundingSource) {
    return {
      sourceType: source.sourceType,
      estimatedAmount: source.estimatedAmount?.toFixed(2) ?? '',
      currency: source.currency,
      frequency: source.frequency ?? '',
      available: source.nextExpectedDate ? 'later' : this.optionFor(source.sourceType).availabilityOptional ? 'unknown' : 'now',
      nextExpectedDate: source.nextExpectedDate ?? '',
      description: source.description ?? '',
    };
  }

  protected toRequest(saved: FundingSource | null): FundingSourceRequest {
    const value = this.form.getRawValue();
    const option = this.option();

    // Questions this source does not ask keep whatever was saved
    const frequency = option.frequency ? value.frequency || null : (saved?.frequency ?? null);
    const date = option.dateLabel
      ? (option.asksAvailability && !this.expectedLater() ? null : value.nextExpectedDate || null)
      : (saved?.nextExpectedDate ?? null);

    return {
      sourceType: value.sourceType,
      description: value.description.trim() || null,
      estimatedAmount: parseMoney(value.estimatedAmount),
      currency: value.currency,
      frequency,
      nextExpectedDate: date,
      isRecurring:
        saved && saved.frequency === frequency
          ? saved.isRecurring
          : frequency !== null && REGULAR.includes(frequency),
      notes: saved?.notes ?? null,
    };
  }
}
