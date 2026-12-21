import { Component, input } from '@angular/core';

/** A coin resting in a pocket. With `drop`, the coin falls in once (used when setup is complete). */
@Component({
  selector: 'app-logo',
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 40 40" aria-hidden="true">
      <circle class="coin" [class.drop]="drop()" cx="20" cy="13" r="9" />
      <path class="pocket" d="M4 15h32v11a11 11 0 0 1-11 11H15A11 11 0 0 1 4 26z" />
      <path class="stitch" d="M9 20.5v5a6.5 6.5 0 0 0 6.5 6.5h9a6.5 6.5 0 0 0 6.5-6.5v-5" />
    </svg>
    @if (wordmark()) {
      <span>PocketIQ</span>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      font-size: 1.2rem;
      font-weight: 750;
      letter-spacing: -0.02em;
    }
    .coin {
      fill: var(--coin);
    }
    .pocket {
      fill: var(--primary);
    }
    .stitch {
      fill: none;
      stroke: #fff;
      stroke-opacity: 0.45;
      stroke-width: 1.4;
      stroke-dasharray: 2.6 2.6;
    }
    .drop {
      animation: drop 0.9s cubic-bezier(0.3, 1.3, 0.5, 1) both;
    }
    @keyframes drop {
      from {
        transform: translateY(-14px);
        opacity: 0;
      }
    }
  `,
})
export class Logo {
  readonly size = input(32);
  readonly wordmark = input(true);
  readonly drop = input(false);
}
