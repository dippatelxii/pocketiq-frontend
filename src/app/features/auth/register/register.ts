import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { applyApiError } from '../../../core/api-errors';
import { AuthService } from '../../../core/services/auth.service';
import { Field, FieldControl } from '../../../shared/field';
import { Icon } from '../../../shared/icon';
import { email, maxLength, required } from '../../../shared/validators';
import { AuthLayout } from '../auth-layout';

function passwordLength({ value }: AbstractControl) {
  return value && (value.length < 8 || value.length > 72)
    ? { length: 'Please use between 8 and 72 characters' }
    : null;
}

function matchesPassword(control: AbstractControl) {
  return control.value && control.value !== control.parent?.get('password')?.value
    ? { match: "The passwords don't match" }
    : null;
}

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, AuthLayout, Field, FieldControl, Icon],
  templateUrl: './register.html',
  styleUrl: '../auth-form.scss',
})
export class Register {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly submitting = signal(false);
  protected readonly error = signal('');

  protected readonly form = inject(NonNullableFormBuilder).group({
    firstName: ['', [required('Please enter your first name'), maxLength(100)]],
    lastName: ['', [required('Please enter your last name'), maxLength(100)]],
    email: ['', [required('Please enter your email'), email()]],
    password: ['', [required('Please choose a password'), passwordLength]],
    confirmPassword: ['', [required('Please enter your password again'), matchesPassword]],
  });

  constructor() {
    const { password, confirmPassword } = this.form.controls;
    password.valueChanges.subscribe(() => confirmPassword.updateValueAndValidity());
  }

  protected submit(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.error.set('');

    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => this.router.navigateByUrl('/').finally(() => this.submitting.set(false)),
      error: (error: unknown) => {
        this.submitting.set(false);
        // The backend answers a duplicate email with an empty 401
        this.error.set(
          error instanceof HttpErrorResponse && error.status === 401
            ? "We couldn't create this account. If you've used this email before, sign in instead."
            : applyApiError(this.form, error),
        );
      },
    });
  }
}
