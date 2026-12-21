import { Component, input, output } from '@angular/core';

import { Icon } from '../../../shared/icon';

/** The end of every entry form: what went wrong, if anything, then save and cancel. */
@Component({
  selector: 'app-editor-actions',
  imports: [Icon],
  template: `
    @if (error()) {
      <p class="notice notice--error" role="alert">
        <app-icon name="circle-alert" /> {{ error() }}
      </p>
    }
    <div class="editor-actions">
      <button type="submit" class="btn btn--primary" [disabled]="saving()">
        {{ saving() ? 'Saving...' : label() }}
      </button>
      <button type="button" class="btn btn--quiet" [disabled]="saving()" (click)="cancelled.emit()">
        Cancel
      </button>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      gap: 1rem;
    }
  `,
})
export class EditorActions {
  readonly label = input.required<string>();
  readonly saving = input(false);
  readonly error = input('');
  readonly cancelled = output<void>();
}
