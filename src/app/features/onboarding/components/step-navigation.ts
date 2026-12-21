import { Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Icon } from '../../../shared/icon';
import { ONBOARDING_STEPS, StepPath } from '../models/onboarding-steps';

/** Back, and one forward button that reads "Skip for now" while an optional step is empty. */
@Component({
  selector: 'app-step-navigation',
  imports: [RouterLink, Icon],
  template: `
    <div class="buttons">
      @if (previous(); as path) {
        <a class="btn btn--quiet" [routerLink]="['/onboarding', path]">
          <app-icon name="arrow-left" [size]="18" /> Back
        </a>
      }
      <button
        type="button"
        class="btn forward"
        [class.btn--primary]="!subdued()"
        [class.btn--secondary]="subdued()"
        [disabled]="saving()"
        (click)="forward.emit()"
      >
        {{ saving() ? 'Saving...' : skippable() ? 'Skip for now' : 'Continue' }}
        @if (!saving()) {
          <app-icon name="arrow-right" [size]="18" />
        }
      </button>
    </div>
    @if (skippable()) {
      <p class="field-hint">You can add this information later.</p>
    }
  `,
  styles: `
    :host {
      display: block;
      padding-top: 1.25rem;
      border-top: 1px solid var(--line);
    }
    .buttons {
      display: flex;
      justify-content: space-between;
      gap: 0.75rem;
    }
    .forward {
      margin-left: auto;
    }
    p {
      text-align: right;
    }
  `,
})
export class StepNavigation {
  readonly step = input.required<StepPath>();
  readonly skippable = input(false);
  /** True while an entry form is open, so its own save button stands out instead. */
  readonly editing = input(false);
  readonly saving = input(false);
  readonly forward = output<void>();

  protected readonly subdued = computed(() => this.skippable() || this.editing());
  protected readonly previous = computed(() => {
    const index = ONBOARDING_STEPS.findIndex(({ path }) => path === this.step());
    return ONBOARDING_STEPS[index - 1]?.path;
  });
}
