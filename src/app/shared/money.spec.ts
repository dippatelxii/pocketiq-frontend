import { formatTotal, parseMoney } from './money';

describe('parseMoney', () => {
  it.each([
    ['1500', 1500],
    ['1500.5', 1500.5],
    ['$1,500.50', 1500.5],
    ['1 500', 1500],
    [' 0 ', 0],
    ['9999999999.99', 9999999999.99],
  ])('reads %s', (text, amount) => expect(parseMoney(text)).toBe(amount));

  // "1500,50" is how the amount is written in French, so it must not become 150050
  it.each(['', 'abc', '-5', '1500,50', '1,50', '10.999', '99999999999', '1e5'])(
    'rejects "%s"',
    (text) => expect(parseMoney(text)).toBeNull(),
  );
});

describe('formatTotal', () => {
  it('adds without rounding errors and keeps currencies apart', () => {
    expect(
      formatTotal([
        { amount: 0.1, currency: 'CAD' },
        { amount: 40, currency: 'USD' },
        { amount: 0.2, currency: 'CAD' },
      ]),
    ).toBe('$0.30 + US$40.00');
  });

  it('is empty when there is nothing to add', () => expect(formatTotal([])).toBe(''));
});
