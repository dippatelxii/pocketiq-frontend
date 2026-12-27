import { afterNextRender, Component, ElementRef, input, viewChild } from '@angular/core';

/** Title, description and the reason for asking. Takes focus so a step change is announced. */
@Component({
  selector: 'app-step-header',
  template: `
    <h1 #title tabindex="-1">{{ heading() }}</h1>
    <p class="muted">{{ description() }}</p>
    @if (why()) {
      <p class="why"><strong>Why we ask:</strong> {{ why() }}</p>
    }
  `,
  styles: `
    :host {
      display: grid;
      gap: 0.6rem;
      max-width: 38rem;
    }
    .muted {
      font-size: 1.0625rem;
    }
    .why {
      padding-left: 0.85rem;
      border-left: 3px solid var(--coin);
      color: var(--ink-soft);
      font-size: 0.9375rem;
    }
    strong {
      color: var(--ink);
    }
  `,
})
export class StepHeader {
  readonly heading = input.required<string>();
  readonly description = input.required<string>();
  readonly why = input('');

  private readonly title = viewChild.required<ElementRef<HTMLElement>>('title');

  constructor() {
    afterNextRender(() => this.title().nativeElement.focus({ preventScroll: true }));
  }
}
