import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { applyApiError } from '../../../core/api-errors';
import { AuthService } from '../../../core/services/auth.service';
import { Field, FieldControl } from '../../../shared/field';
import { Icon } from '../../../shared/icon';
import { email, required } from '../../../shared/validators';
import { AuthLayout } from '../auth-layout';

const NOTICES: Record<string, string> = {
  saved: 'Your progress is saved. Sign in any time to continue.',
  expired: 'You were signed out. Sign in again to continue.',
};

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, AuthLayout, Field, FieldControl, Icon],
  templateUrl: './login.html',
  styleUrl: '../auth-form.scss',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /** From the URL: why the student was sent here. */
  readonly reason = input<string>();
  protected readonly notice = computed(() => NOTICES[this.reason() ?? '']);

  protected readonly submitting = signal(false);
  protected readonly error = signal('');

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [required('Please enter your email'), email()]],
    password: ['', required('Please enter your password')],
  });

  protected submit(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.error.set('');

    this.auth.login(this.form.getRawValue()).subscribe({
      // The dashboard's guard sends students who are not done yet to onboarding
      next: () => this.router.navigateByUrl('/').finally(() => this.submitting.set(false)),
      error: (error: unknown) => {
        this.submitting.set(false);
        this.error.set(
          error instanceof HttpErrorResponse && error.status === 401
            ? "That email and password don't match. Please try again."
            : applyApiError(this.form, error),
        );
      },
    });
  }
}
