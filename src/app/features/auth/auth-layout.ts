import { Component, input } from '@angular/core';

import { Logo } from '../../shared/logo';

/** The page around the login and register forms. */
@Component({
  selector: 'app-auth-layout',
  imports: [Logo],
  template: `
    <aside>
      <app-logo />
      <div>
        <app-logo [size]="132" [wordmark]="false" />
        <p class="headline">Know what you have, and what it needs to cover.</p>
        <p class="muted">Money management for international students in Canada.</p>
      </div>
    </aside>
    <main>
      <div class="form">
        <app-logo class="mobile-logo" />
        <h1>{{ heading() }}</h1>
        <p class="muted">{{ description() }}</p>
        <ng-content />
      </div>
    </main>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
      min-height: 100dvh;
    }
    aside {
      display: grid;
      grid-template-rows: auto 1fr;
      padding: 2rem clamp(1.5rem, 4vw, 3.5rem);
      background: var(--primary-soft);
    }
    aside div {
      align-self: center;
      max-width: 26rem;
      padding-bottom: 4rem;
    }
    .headline {
      margin: 1.75rem 0 0.75rem;
      font-size: clamp(1.75rem, 1rem + 2vw, 2.5rem);
      font-weight: 700;
      line-height: 1.12;
      letter-spacing: -0.025em;
      text-wrap: balance;
    }
    main {
      display: grid;
      place-items: center;
      padding: 2rem 1.25rem;
      background: var(--surface);
    }
    .form {
      width: min(100%, 420px);
    }
    h1 {
      margin-bottom: 0.5rem;
    }
    .mobile-logo {
      display: none;
      margin-bottom: 2rem;
    }
    @media (max-width: 860px) {
      :host {
        grid-template-columns: minmax(0, 1fr);
      }
      aside {
        display: none;
      }
      main {
        place-items: start center;
      }
      .mobile-logo {
        display: inline-flex;
      }
    }
  `,
})
export class AuthLayout {
  readonly heading = input.required<string>();
  readonly description = input.required<string>();
}
