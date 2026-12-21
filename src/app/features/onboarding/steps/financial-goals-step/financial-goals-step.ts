import { Component, computed, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Observable } from 'rxjs';

import { ChoiceGroup } from '../../../../shared/choice-group';
import { Icon } from '../../../../shared/icon';
import { StepHeader } from '../../components/step-header';
import { StepNavigation } from '../../components/step-navigation';
import { ReviewFrequency } from '../../models/onboarding.models';
import { FINANCIAL_GOALS, REVIEW_FREQUENCIES } from '../../models/onboarding-options';
import { Draft } from '../../services/onboarding.store';
import { StepForm } from '../step-form';

@Component({
  selector: 'app-financial-goals-step',
  imports: [ReactiveFormsModule, ChoiceGroup, Icon, StepHeader, StepNavigation],
  host: { class: 'step' },
  templateUrl: './financial-goals-step.html',
  styleUrl: './financial-goals-step.scss',
})
export class FinancialGoalsStep extends StepForm {
  readonly step = 'goals';

  protected readonly reviewFrequencies = REVIEW_FREQUENCIES;
  /** A goal saved with other wording is still offered, so it is never dropped unnoticed. */
  protected readonly goals = computed(() => {
    const saved = this.store.profile()?.primaryFinancialGoal;
    return saved && !FINANCIAL_GOALS.includes(saved)
      ? [saved, ...FINANCIAL_GOALS]
      : FINANCIAL_GOALS;
  });
  protected readonly canSkip = computed(() => {
    const profile = this.store.profile();
    return !this.dirty() && !profile?.primaryFinancialGoal && !profile?.reviewFrequency;
  });

  protected readonly form = inject(NonNullableFormBuilder).group({
    primaryFinancialGoal: [this.store.profile()?.primaryFinancialGoal ?? null],
    reviewFrequency: [this.store.profile()?.reviewFrequency ?? (null as ReviewFrequency | null)],
  });

  protected restoreDraft({ value }: Draft): void {
    this.form.reset(value);
  }

  protected save(): Observable<boolean> {
    // The route guard only opens this step once a profile is saved
    const { id, createdAt, updatedAt, ...profile } = this.store.profile()!;
    return this.submit(this.store.saveProfile({ ...profile, ...this.form.getRawValue() }), () =>
      this.form.markAsPristine(),
    );
  }
}
