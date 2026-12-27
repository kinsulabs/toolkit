/** Shows dates. It decides nothing. The screens, the emails, and the PDF files all use this file. */

/** The month is a word, because 3/4 is April 3 in Colombia and March 4 in the United States. */
const DAY_FORMAT = { day: "numeric", month: "short", year: "numeric" } as const;
const TIME_FORMAT = { hour: "numeric", minute: "2-digit" } as const;

/** A moment in the time zone of the reader. `moment` is what the API sends, such as `2027-01-01T01:00:00Z`. */
export function formatMoment(
  moment: string,
  locale: string,
  timeZone: string,
): string {
  return new Intl.DateTimeFormat(locale, {
    ...DAY_FORMAT,
    ...TIME_FORMAT,
    timeZone,
  }).format(new Date(moment));
}

/** A day without time, such as `2026-12-31`. It is the same day for everyone, so it receives no time zone. */
export function formatDay(day: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    ...DAY_FORMAT,
    timeZone: "UTC",
  }).format(new Date(`${day}T00:00:00Z`));
}
