import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

import { toIsoDate } from './dates';
import { parseMoney } from './money';

/**
 * Every validator here stores the message to show as the error value, for example
 * `{ required: 'Please enter your program' }`, so templates never map error codes to text.
 */
export function firstErrorMessage(control: AbstractControl): string | null {
  const message = Object.values(control.errors ?? {}).find((value) => typeof value === 'string');
  return message ?? null;
}

export function required(message: string): ValidatorFn {
  return ({ value }) => {
    const empty = value === null || value === undefined || String(value).trim() === '';
    return empty ? { required: message } : null;
  };
}

export function maxLength(max: number): ValidatorFn {
  return ({ value }) =>
    String(value ?? '').trim().length > max
      ? { maxLength: `Please use ${max} characters or fewer` }
      : null;
}

export function email(message = 'Please enter a valid email address'): ValidatorFn {
  return ({ value }) =>
    value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim()) ? { email: message } : null;
}

export function money(options: { allowZero?: boolean } = {}): ValidatorFn {
  return ({ value }): ValidationErrors | null => {
    if (!String(value ?? '').trim()) {
      return null;
    }
    const amount = parseMoney(value);
    if (amount === null) {
      return { money: 'Please enter a valid amount, like 1500 or 1500.50' };
    }
    if (amount === 0 && !options.allowZero) {
      return { money: 'Please enter an amount greater than zero' };
    }
    return null;
  };
}

/** Catches slips such as year 0202, which a date input accepts. */
export function plausibleDate(): ValidatorFn {
  return ({ value }) =>
    value && (value < '2000-01-01' || value > '2100-12-31' || value.length !== 10)
      ? { date: 'Please select a valid date' }
      : null;
}

/** The date already saved stays valid, so an overdue payment can still be edited or marked as paid. */
export function notInPast(savedDate: () => string | null): ValidatorFn {
  return ({ value }) =>
    value && value !== savedDate() && value < toIsoDate(new Date())
      ? { past: 'Please choose today or a later date' }
      : null;
}
