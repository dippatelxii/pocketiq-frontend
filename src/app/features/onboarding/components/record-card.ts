import { Component, input, output, signal } from '@angular/core';

import { Icon } from '../../../shared/icon';

/** One saved source, account, expense or payment, with edit and delete. */
@Component({
  selector: 'app-record-card',
  imports: [Icon],
  template: `
    <span class="icon"><app-icon [name]="icon()" /></span>
    <div class="text">
      <h3>{{ title() }}</h3>
      @if (detail()) {
        <p class="muted">{{ detail() }}</p>
      }
      <ng-content />
    </div>
    <p class="amount money">{{ amount() }}</p>

    <div class="actions">
      @if (confirming()) {
        <span>Remove this?</span>
        <button
          type="button"
          class="btn btn--danger btn--small"
          [disabled]="disabled()"
          [attr.aria-label]="'Yes, remove ' + title()"
          (click)="remove.emit(); confirming.set(false)"
        >
          Remove
        </button>
        <button type="button" class="btn btn--quiet btn--small" (click)="confirming.set(false)">
          Keep
        </button>
      } @else {
        <button
          type="button"
          class="btn btn--quiet btn--small"
          [disabled]="disabled()"
          [attr.aria-label]="'Edit ' + title()"
          (click)="edit.emit()"
        >
          <app-icon name="pencil" [size]="16" /> Edit
        </button>
        <button
          type="button"
          class="btn btn--quiet btn--small"
          [disabled]="disabled()"
          [attr.aria-label]="'Delete ' + title()"
          (click)="confirming.set(true)"
        >
          <app-icon name="trash-2" [size]="16" /> Delete
        </button>
      }
    </div>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      gap: 0.25rem 0.9rem;
      align-items: start;
      padding: 1rem 1rem 0.5rem;
      border: 1px solid var(--line);
      border-radius: var(--radius-m);
      background: var(--surface);
    }
    .icon {
      display: grid;
      place-items: center;
      width: 42px;
      height: 42px;
      border-radius: 12px;
      background: var(--primary-soft);
      color: var(--primary);
    }
    .text {
      min-width: 0;
      overflow-wrap: anywhere;
    }
    .muted {
      font-size: 0.9375rem;
    }
    .amount {
      font-size: 1.0625rem;
      font-weight: 700;
      text-align: right;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      grid-column: 2 / -1;
      align-items: center;
      margin-left: -0.9rem;
    }
    .actions span {
      padding-inline: 0.9rem 0.6rem;
      font-weight: 600;
    }
    @media (max-width: 480px) {
      :host {
        grid-template-columns: auto minmax(0, 1fr);
      }
      .amount {
        grid-column: 2;
        text-align: left;
      }
    }
  `,
})
export class RecordCard {
  readonly icon = input.required<string>();
  readonly title = input.required<string>();
  readonly detail = input('');
  readonly amount = input('');
  readonly disabled = input(false);
  readonly edit = output<void>();
  readonly remove = output<void>();

  protected readonly confirming = signal(false);
}
