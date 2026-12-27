import { Component, computed, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { Field, FieldControl } from './field';

const COMMON_CURRENCIES = ['CAD', 'USD', 'INR', 'CNY', 'EUR', 'GBP', 'PHP', 'NGN', 'BRL', 'MXN'];

/** An amount with its currency. Without a currency control, the currency is only displayed. */
@Component({
  selector: 'app-money-field',
  imports: [ReactiveFormsModule, Field, FieldControl],
  template: `
    <app-field [label]="label()" [control]="control()" [hint]="hint()" [optional]="optional()">
      <div class="row">
        <input
          appControl
          class="money"
          type="text"
          inputmode="decimal"
          autocomplete="off"
          placeholder="0.00"
          [formControl]="control()"
        />
        @if (currency(); as currencyControl) {
          <select class="input" aria-label="Currency" [formControl]="currencyControl">
            @for (code of currencies(); track code) {
              <option [value]="code">{{ code }}</option>
            }
          </select>
        } @else {
          <span class="fixed">{{ currencyCode() }}</span>
        }
      </div>
    </app-field>
  `,
  styles: `
    .row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    select {
      flex: none;
      width: 6.2rem;
    }
    .fixed {
      color: var(--ink-soft);
      font-weight: 600;
    }
  `,
})
export class MoneyField {
  readonly label = input.required<string>();
  readonly control = input.required<FormControl<string>>();
  readonly currency = input<FormControl<string>>();
  readonly currencyCode = input('CAD');
  readonly hint = input('');
  readonly optional = input(false);

  /** Keeps an already saved currency selectable even when it is not a common one. */
  protected readonly currencies = computed(() => {
    const saved = this.currency()?.value;
    return saved && !COMMON_CURRENCIES.includes(saved)
      ? [...COMMON_CURRENCIES, saved]
      : COMMON_CURRENCIES;
  });
}
