import { Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { visibleError } from './field';

export interface Choice<T = unknown> {
  value: T;
  label: string;
}

let nextId = 0;

/** A short set of options shown side by side. These are real radio buttons, so arrow keys work. */
@Component({
  selector: 'app-choice-group',
  imports: [ReactiveFormsModule],
  template: `
    <fieldset [attr.aria-describedby]="error() ? name + '-error' : null">
      <legend class="field-label">
        {{ label() }}
        @if (optional()) {
          <span class="field-optional">(optional)</span>
        }
      </legend>
      <div class="choices">
        @for (choice of choices(); track choice.value) {
          <label class="choice">
            <input
              class="visually-hidden"
              type="radio"
              [name]="name"
              [value]="choice.value"
              [formControl]="control()"
              [attr.aria-invalid]="error() ? true : null"
            />
            <span>{{ choice.label }}</span>
          </label>
        }
      </div>
      @if (error()) {
        <p class="field-error" [id]="name + '-error'">{{ error() }}</p>
      }
    </fieldset>
  `,
  styles: `
    .choices {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .choice {
      position: relative;
      cursor: pointer;
    }
    .choice span {
      display: flex;
      align-items: center;
      min-height: 48px;
      padding: 0.5rem 1.1rem;
      border: 1.5px solid var(--control-line);
      border-radius: 999px;
      background: var(--surface);
      font-weight: 550;
      line-height: 1.25;
      transition:
        background-color 0.15s,
        border-color 0.15s;
    }
    .choice:hover span {
      border-color: var(--primary);
    }
    input:checked + span {
      border-color: var(--primary);
      background: var(--primary-soft);
      color: var(--primary-strong);
      box-shadow: inset 0 0 0 1px var(--primary);
    }
    input:focus-visible + span {
      outline: 3px solid var(--primary);
      outline-offset: 2px;
    }
  `,
})
export class ChoiceGroup {
  readonly label = input.required<string>();
  readonly control = input.required<FormControl>();
  readonly choices = input.required<readonly Choice[]>();
  readonly optional = input(false);

  protected readonly name = `choice-${nextId++}`;
  protected readonly error = visibleError(this.control);
}
