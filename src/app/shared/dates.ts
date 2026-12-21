const DISPLAY = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

/** The backend sends and expects calendar dates as YYYY-MM-DD, with no time zone. */
export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Built from its parts because `new Date('2027-01-01')` means UTC, which is Dec 31 in Canada. */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  return DISPLAY.format(new Date(year, month - 1, day));
}
