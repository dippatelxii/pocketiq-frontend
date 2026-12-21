import { Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { Icon } from '../../shared/icon';
import { Logo } from '../../shared/logo';
import { ONBOARDING_STEPS, OnboardingStep } from './models/onboarding-steps';
import { OnboardingStore } from './services/onboarding.store';

/** The frame around every step: header, progress, and leaving safely. */
@Component({
  selector: 'app-onboarding',
  imports: [RouterOutlet, RouterLink, Icon, Logo],
  host: { '(window:beforeunload)': 'warnBeforeUnload($event)' },
  templateUrl: './onboarding.html',
  styleUrl: './onboarding.scss',
})
export class Onboarding {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly store = inject(OnboardingStore);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('leaveDialog');
  protected readonly activeStep = signal<OnboardingStep | null>(null);
  protected readonly leaving = signal(false);

  protected readonly completed = computed(() => !!this.store.status()?.onboardingCompleted);
  protected readonly steps = ONBOARDING_STEPS;
  /** The review is the finish line rather than a numbered step. */
  protected readonly stepCount = ONBOARDING_STEPS.length - 1;
  protected readonly index = computed(() =>
    Math.max(
      0,
      ONBOARDING_STEPS.findIndex(({ path }) => path === this.activeStep()?.step),
    ),
  );
  protected readonly position = computed(() =>
    this.index() < this.stepCount ? `Step ${this.index() + 1} of ${this.stepCount}` : 'Final step',
  );

  protected exit(): void {
    if (this.leaving()) {
      return;
    }
    this.leaving.set(true);
    this.activeStep()!
      .saveProgress()
      .subscribe((saved) => {
        this.leaving.set(false);
        if (saved && !this.store.unfinishedSteps().length) {
          this.leave();
        } else {
          this.dialog().nativeElement.showModal();
        }
      });
  }

  protected async leave(): Promise<void> {
    await this.router.navigate(['/login'], { queryParams: { reason: 'saved' } });
    this.auth.logout();
    this.store.clear();
  }

  protected warnBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.activeStep()?.hasUnsavedChanges() || this.store.unfinishedSteps().length) {
      event.preventDefault();
    }
  }
}
