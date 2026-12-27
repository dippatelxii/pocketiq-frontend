import { Component, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';

import { Icon } from '../../shared/icon';

/** Shown when a guard cannot load the student's data. Retrying keeps them signed in. */
@Component({
  selector: 'app-connection-error',
  imports: [Icon],
  template: `
    <main class="card">
      <app-icon name="cloud-off" [size]="40" />
      <h1>We can't load your information</h1>
      <p class="muted">
        PocketIQ isn't responding right now. Everything you've saved is safe. Check your connection
        and try again.
      </p>
      <button type="button" class="btn btn--primary" [disabled]="retrying()" (click)="retry()">
        {{ retrying() ? 'Trying again...' : 'Try again' }}
      </button>
    </main>
  `,
  styles: `
    main {
      display: grid;
      justify-items: start;
      gap: 1rem;
      width: min(520px, calc(100% - 2rem));
      margin: 15vh auto;
    }
    app-icon {
      color: var(--primary);
    }
  `,
})
export class ConnectionError {
  private readonly router = inject(Router);

  /** From the URL: the page that could not be opened. */
  readonly from = input('/');
  protected readonly retrying = signal(false);

  protected async retry(): Promise<void> {
    this.retrying.set(true);
    await this.router.navigateByUrl(this.from() || '/');
    this.retrying.set(false);
  }
}
