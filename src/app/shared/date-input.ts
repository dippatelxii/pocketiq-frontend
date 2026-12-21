import { Directive, ElementRef, inject } from '@angular/core';
import { NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';

/**
 * A half-typed or impossible date reads as an empty value, so an optional date would be dropped
 * without a word. The browser reports it as bad input instead, which this turns into an error.
 */
@Directive({
  selector: 'input[type=date][appControl]',
  providers: [{ provide: NG_VALIDATORS, useExisting: DateInput, multi: true }],
  host: { '(input)': 'revalidate()', '(blur)': 'revalidate()' },
})
export class DateInput implements Validator {
  private readonly element = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  protected revalidate: () => void = () => {};

  validate(): ValidationErrors | null {
    return this.element.validity?.badInput ? { badDate: 'Please select a valid date' } : null;
  }

  registerOnValidatorChange(onChange: () => void): void {
    this.revalidate = onChange;
  }
}
