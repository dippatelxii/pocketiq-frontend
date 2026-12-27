import { Component, computed, Directive, effect, inject, input, signal } from '@angular/core';
import { AbstractControl } from '@angular/forms';

import { firstErrorMessage } from './validators';

let nextId = 0;

/** Follows a control and exposes its message once the student has visited the field. */
export function visibleError(control: () => AbstractControl) {
  const message = signal<string | null>(null);

  effect((onCleanup) => {
    const current = control();
    const update = () => message.set(current.touched ? firstErrorMessage(current) : null);
    update();
    const subscription = current.events.subscribe(update);
    onCleanup(() => subscription.unsubscribe());
  });

  return message.asReadonly();
}

/** Label, hint and error message around one input marked with `appControl`. */
@Component({
  selector: 'app-field',
  template: `
    <label class="field-label" [attr.for]="id">
      {{ label() }}
      @if (optional()) {
        <span class="field-optional">(optional)</span>
      }
    </label>
    <ng-content />
    @if (hint()) {
      <p class="field-hint" [id]="id + '-hint'">{{ hint() }}</p>
    }
    @if (error()) {
      <p class="field-error" [id]="id + '-error'">{{ error() }}</p>
    }
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
    }
  `,
})
export class Field {
  readonly label = input.required<string>();
  readonly control = input.required<AbstractControl>();
  readonly hint = input('');
  readonly optional = input(false);

  readonly id = `field-${nextId++}`;
  readonly error = visibleError(this.control);

  readonly describedBy = computed(() => {
    const ids = [this.hint() && `${this.id}-hint`, this.error() && `${this.id}-error`];
    return ids.filter(Boolean).join(' ') || null;
  });
}

/** Connects the input to the label, hint and error of the surrounding app-field. */
@Directive({
  selector: '[appControl]',
  host: {
    class: 'input',
    '[id]': 'field.id',
    '[attr.aria-invalid]': 'field.error() ? true : null',
    '[attr.aria-describedby]': 'field.describedBy()',
    '[attr.aria-required]': 'field.optional() ? null : true',
  },
})
export class FieldControl {
  protected readonly field = inject(Field);
}
