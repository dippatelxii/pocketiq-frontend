import { FormControl } from '@angular/forms';

import { formatDate, toIsoDate } from './dates';
import { firstErrorMessage, money, notInPast, plausibleDate, required } from './validators';

const messageFor = (value: unknown, ...validators: ReturnType<typeof required>[]) =>
  firstErrorMessage(new FormControl(value, validators));

describe('validators', () => {
  it('treats blank text as missing, but not zero or false', () => {
    expect(messageFor('   ', required('Missing'))).toBe('Missing');
    expect(messageFor(0, required('Missing'))).toBeNull();
    expect(messageFor(false, required('Missing'))).toBeNull();
  });

  it('allows a zero amount only where it makes sense', () => {
    expect(messageFor('0', money())).toContain('greater than zero');
    expect(messageFor('0', money({ allowZero: true }))).toBeNull();
    expect(messageFor('', money())).toBeNull();
  });

  it('rejects past dates unless that date was already saved', () => {
    const today = toIsoDate(new Date());
    expect(
      messageFor(
        today,
        notInPast(() => null),
      ),
    ).toBeNull();
    expect(
      messageFor(
        '2020-01-01',
        notInPast(() => null),
      ),
    ).toContain('today or a later date');
    expect(
      messageFor(
        '2020-01-01',
        notInPast(() => '2020-01-01'),
      ),
    ).toBeNull();
  });

  it('catches mistyped years', () => {
    expect(messageFor('0202-01-01', plausibleDate())).toBe('Please select a valid date');
    expect(messageFor('2027-01-01', plausibleDate())).toBeNull();
  });
});

describe('formatDate', () => {
  it('shows the same calendar day in every time zone', () => {
    expect(formatDate('2027-01-01')).toBe('Jan 1, 2027');
  });
});
