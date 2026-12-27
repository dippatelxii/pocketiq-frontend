import { HttpErrorResponse } from '@angular/common/http';
import { FormGroup } from '@angular/forms';

import { ApiErrorBody } from './models/api-error.models';

export function fieldErrorsOf(error: unknown): Record<string, string> {
  const body = error instanceof HttpErrorResponse ? (error.error as ApiErrorBody | null) : null;
  return body?.fieldErrors ?? {};
}

export function describeApiError(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'Something went wrong. Please try again.';
  }
  if (error.status === 0) {
    return "We can't reach PocketIQ right now. Check your connection and try again.";
  }
  const body = error.error as ApiErrorBody | null;
  // 4xx messages are written for students. 5xx responses carry none.
  return (error.status < 500 && body?.message) || 'Something went wrong. Please try again.';
}

/**
 * Shows backend field errors next to their inputs and returns the message for the form as a whole.
 * Errors for fields that are not on this form are added to that message instead of being lost.
 */
export function applyApiError(form: FormGroup, error: unknown): string {
  const elsewhere: string[] = [];
  for (const [name, message] of Object.entries(fieldErrorsOf(error))) {
    const control = form.get(name);
    if (control) {
      control.setErrors({ server: message });
      control.markAsTouched();
    } else {
      elsewhere.push(message);
    }
  }
  return [describeApiError(error), ...elsewhere].join(' ');
}
