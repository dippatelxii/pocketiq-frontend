import { computed, Directive, signal } from '@angular/core';
import { Observable, of } from 'rxjs';

import { describeApiError } from '../../../core/api-errors';
import { SavedRecord } from '../models/onboarding.models';
import { Draft, RecordCollection } from '../services/onboarding.store';
import { StepForm } from './step-form';

/** A step that keeps a list of records and one form to add or edit them. */
@Directive()
export abstract class RecordStep<T extends SavedRecord, R> extends StepForm {
  protected abstract readonly records: RecordCollection<T, R>;

  /** Null while the form is closed. `record` is null while adding something new. */
  protected readonly editor = signal<{ record: T | null } | null>(null);
  protected readonly editing = computed(() => this.editor()?.record ?? null);
  protected readonly listError = signal('');
  protected readonly canSkip = computed(() => !this.records.items().length && !this.dirty());

  /** The form values for a saved record. */
  protected abstract toForm(record: T): Record<string, unknown>;
  /** The full request, including fields of the saved record that this step does not show. */
  protected abstract toRequest(saved: T | null): R;

  protected add(prefill: Record<string, unknown> = {}): void {
    this.openEditor(null, prefill);
    this.focusFirst('.editor .input, .editor input');
  }

  protected edit(record: T): void {
    this.openEditor(record, this.toForm(record));
    this.focusFirst('.editor .input, .editor input');
  }

  protected openEditor(record: T | null, value: Record<string, unknown>): void {
    this.listError.set('');
    this.error.set('');
    this.editor.set({ record });
    this.form.reset(value);
  }

  protected closeEditor(): void {
    this.editor.set(null);
    this.error.set('');
    this.form.reset();
    this.focusFirst('h1');
  }

  protected save(): Observable<boolean> {
    const editor = this.editor();
    if (!editor) {
      return of(true);
    }
    if (!this.isValid()) {
      return of(false);
    }
    const request = this.toRequest(editor.record);
    return this.submit(
      editor.record ? this.records.update(editor.record.id, request) : this.records.create(request),
      () => this.closeEditor(),
    );
  }

  protected remove(record: T): void {
    this.changeList(this.records.delete(record.id));
  }

  /** For changes made straight from the list, outside the form. */
  protected changeList(request: Observable<unknown>): void {
    if (this.saving()) {
      return;
    }
    this.saving.set(true);
    this.listError.set('');
    request.subscribe({
      error: (error: unknown) => {
        this.listError.set(describeApiError(error));
        this.saving.set(false);
      },
      complete: () => this.saving.set(false),
    });
  }

  protected override draftRecordId(): number | null {
    return this.editing()?.id ?? null;
  }

  protected restoreDraft({ recordId, value }: Draft): void {
    const record = this.records.items().find(({ id }) => id === recordId) ?? null;
    this.openEditor(record, value);
  }
}
