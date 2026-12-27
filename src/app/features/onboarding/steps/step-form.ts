import {
  afterNextRender,
  Directive,
  ElementRef,
  inject,
  Injector,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, finalize, map, Observable, of } from 'rxjs';

import { applyApiError } from '../../../core/api-errors';
import { ONBOARDING_STEPS, OnboardingStep, StepPath } from '../models/onboarding-steps';
import { Draft, OnboardingStore } from '../services/onboarding.store';

/** What every step with a form shares: saving, errors, drafts and moving on. */
@Directive()
export abstract class StepForm implements OnboardingStep, OnInit, OnDestroy {
  protected readonly store = inject(OnboardingStore);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private destroyed = false;

  abstract readonly step: StepPath;
  protected abstract readonly form: FormGroup;

  protected readonly dirty = signal(false);
  protected readonly saving = signal(false);
  protected readonly error = signal('');

  /** Validates and saves what is in the form. Emits whether it was saved. */
  protected abstract save(): Observable<boolean>;
  protected abstract restoreDraft(draft: Draft): void;

  /** The id of the record being edited, or null for something new. */
  protected draftRecordId(): number | null {
    return null;
  }

  ngOnInit(): void {
    this.form.events.subscribe(() => this.dirty.set(this.form.dirty));

    const draft = this.store.draft(this.step);
    if (draft) {
      this.restoreDraft(draft);
      this.form.markAsDirty();
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.store.setDraft(
      this.step,
      this.form.dirty ? { recordId: this.draftRecordId(), value: this.form.getRawValue() } : null,
    );
  }

  hasUnsavedChanges(): boolean {
    return this.form.dirty;
  }

  saveProgress(): Observable<boolean> {
    return this.form.dirty ? this.save() : of(true);
  }

  /** Emits whether the student can move on. Optional steps only need their changes saved. */
  protected finishStep(): Observable<boolean> {
    return this.saveProgress();
  }

  protected next(): void {
    this.finishStep().subscribe((saved) => {
      // The student may have moved to another step while the save was running
      if (saved && !this.destroyed) {
        const index = ONBOARDING_STEPS.findIndex(({ path }) => path === this.step);
        this.router.navigate(['/onboarding', ONBOARDING_STEPS[index + 1].path]);
      }
    });
  }

  protected isValid(): boolean {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.focusFirst('[aria-invalid="true"]');
      return false;
    }
    return true;
  }

  /** Runs one request at a time and turns a failure into messages on the form. */
  protected submit<T>(request: Observable<T>, onSaved: (saved: T) => void): Observable<boolean> {
    if (this.saving()) {
      return of(false);
    }
    this.saving.set(true);
    this.error.set('');

    return request.pipe(
      map((saved) => {
        onSaved(saved);
        this.store.setDraft(this.step, null);
        return true;
      }),
      catchError((error: unknown) => {
        this.error.set(applyApiError(this.form, error));
        this.focusFirst('[aria-invalid="true"]');
        return of(false);
      }),
      finalize(() => this.saving.set(false)),
    );
  }

  protected focusFirst(selector: string): void {
    afterNextRender(() => this.host.querySelector<HTMLElement>(selector)?.focus(), {
      injector: this.injector,
    });
  }
}
