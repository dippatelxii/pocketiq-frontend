import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { Icon } from '../../shared/icon';
import { Logo } from '../../shared/logo';
import { OnboardingStore } from '../onboarding/services/onboarding.store';

/** Placeholder: gives completed students somewhere to land until the dashboard is built. */
@Component({
  selector: 'app-dashboard',
  imports: [Icon, Logo],
  template: `
    <header>
      <app-logo />
      <button type="button" class="btn btn--quiet btn--small" (click)="signOut()">
        <app-icon name="log-out" [size]="17" /> Sign out
      </button>
    </header>
    <main class="card">
      <h1>Welcome, {{ user()?.firstName }}</h1>
      <p class="muted">Your setup is complete. Your financial dashboard is coming soon.</p>
    </main>
  `,
  styles: `
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-height: 68px;
      padding: 0.6rem clamp(1rem, 3vw, 2.25rem);
      border-bottom: 1px solid var(--line);
      background: var(--surface);
    }
    main {
      display: grid;
      gap: 0.6rem;
      width: min(720px, calc(100% - 2rem));
      margin: clamp(1.5rem, 6vw, 4rem) auto;
    }
  `,
})
export class Dashboard {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly store = inject(OnboardingStore);

  protected readonly user = this.auth.user;

  protected async signOut(): Promise<void> {
    await this.router.navigateByUrl('/login');
    this.auth.logout();
    this.store.clear();
  }
}
