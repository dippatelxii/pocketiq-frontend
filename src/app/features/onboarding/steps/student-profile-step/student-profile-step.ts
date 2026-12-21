import { Component, inject } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Observable, of } from 'rxjs';

import { AuthService } from '../../../../core/services/auth.service';
import { ChoiceGroup } from '../../../../shared/choice-group';
import { DateInput } from '../../../../shared/date-input';
import { Field, FieldControl } from '../../../../shared/field';
import { Icon } from '../../../../shared/icon';
import { maxLength, plausibleDate, required } from '../../../../shared/validators';
import { StepHeader } from '../../components/step-header';
import { StepNavigation } from '../../components/step-navigation';
import { Province } from '../../models/onboarding.models';
import { PROVINCES } from '../../models/onboarding-options';
import { Draft } from '../../services/onboarding.store';
import { StepForm } from '../step-form';

function notBeforeStart(control: AbstractControl) {
  const start = control.parent?.get('programStartDate')?.value;
  return start && control.value && control.value < start
    ? { order: 'Graduation must be on or after your start date' }
    : null;
}

@Component({
  selector: 'app-student-profile-step',
  imports: [
    ReactiveFormsModule,
    Field,
    FieldControl,
    DateInput,
    ChoiceGroup,
    Icon,
    StepHeader,
    StepNavigation,
  ],
  host: { class: 'step' },
  templateUrl: './student-profile-step.html',
  styles: `
    .account {
      display: flex;
      align-items: center;
      gap: 0.9rem;
      padding-bottom: 1.35rem;
      margin-bottom: 1.35rem;
      border-bottom: 1px solid var(--line);
    }
    .account div {
      min-width: 0;
      overflow-wrap: anywhere;
    }
    .initials {
      display: grid;
      flex: none;
      place-items: center;
      width: 46px;
      height: 46px;
      border-radius: 50%;
      background: var(--coin-soft);
      color: var(--coin-ink);
      font-weight: 700;
    }
  `,
})
export class StudentProfileStep extends StepForm {
  readonly step = 'profile';

  protected readonly user = inject(AuthService).user;
  protected readonly provinces = Object.entries(PROVINCES);
  protected readonly yesNo = [
    { value: true, label: "Yes, I'm an international student" },
    { value: false, label: 'No' },
  ];

  protected readonly form = inject(NonNullableFormBuilder).group({
    institutionName: ['', [required('Please enter your university or college'), maxLength(150)]],
    province: ['' as Province | '', required('Please select your province or territory')],
    programName: ['', [required('Please enter your program'), maxLength(150)]],
    programStartDate: ['', [required('Please select your start date'), plausibleDate()]],
    expectedGraduationDate: [
      '',
      [required('Please select a date. Your best guess is fine'), plausibleDate(), notBeforeStart],
    ],
    internationalStudent: [null as boolean | null],
  });

  override ngOnInit(): void {
    const { programStartDate, expectedGraduationDate } = this.form.controls;
    programStartDate.valueChanges.subscribe(() => expectedGraduationDate.updateValueAndValidity());

    const profile = this.store.profile();
    if (profile) {
      this.form.reset({
        institutionName: profile.institutionName,
        province: profile.province,
        programName: profile.programName,
        programStartDate: profile.programStartDate ?? '',
        expectedGraduationDate: profile.expectedGraduationDate ?? '',
        internationalStudent: profile.internationalStudent,
      });
    }
    super.ngOnInit();
  }

  protected restoreDraft({ value }: Draft): void {
    this.form.reset(value);
  }

  /** This is the one step that cannot be skipped, so it is checked even when nothing was typed. */
  protected override finishStep(): Observable<boolean> {
    if (!this.isValid()) {
      return of(false);
    }
    return this.form.dirty ? this.save() : of(true);
  }

  /** The dates can wait when leaving early: the backend only needs them to complete onboarding. */
  override saveProgress(): Observable<boolean> {
    if (!this.form.dirty) {
      return of(true);
    }
    const { programStartDate, expectedGraduationDate, ...others } = this.form.controls;
    const canSave =
      Object.values(others).every((control) => control.valid) &&
      [programStartDate, expectedGraduationDate].every(
        (date) => date.valid || (!date.value && !date.hasError('badDate')),
      );
    return canSave ? this.save() : of(this.isValid());
  }

  protected save(): Observable<boolean> {
    const value = this.form.getRawValue();
    const saved = this.store.profile();
    return this.submit(
      this.store.saveProfile({
        institutionName: value.institutionName.trim(),
        province: value.province as Province,
        programName: value.programName.trim(),
        programStartDate: value.programStartDate || null,
        expectedGraduationDate: value.expectedGraduationDate || null,
        internationalStudent: value.internationalStudent,
        // Chosen in step 6, and cleared by the backend if left out here
        primaryFinancialGoal: saved?.primaryFinancialGoal ?? null,
        reviewFrequency: saved?.reviewFrequency ?? null,
      }),
      () => this.form.markAsPristine(),
    );
  }
}
