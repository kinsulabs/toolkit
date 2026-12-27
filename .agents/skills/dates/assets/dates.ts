/** Calculations with dates. Only the backend uses this file. Each function receives the moment or the zone it needs. */

/** The day it is now in a time zone. */
export function todayIn(
  timeZone: string,
  now: Temporal.Instant,
): Temporal.PlainDate {
  return now.toZonedDateTimeISO(timeZone).toPlainDate();
}

/** The moments between two days, both included. Search with `>= start` and `< end`. */
export function rangeOfDays(
  firstDay: Temporal.PlainDate,
  lastDay: Temporal.PlainDate,
  timeZone: string,
): { start: Temporal.Instant; end: Temporal.Instant } {
  if (Temporal.PlainDate.compare(firstDay, lastDay) > 0) {
    throw new RangeError(
      `The first day (${firstDay}) is after the last day (${lastDay})`,
    );
  }
  return {
    start: firstDay.toZonedDateTime(timeZone).toInstant(),
    end: lastDay.add({ days: 1 }).toZonedDateTime(timeZone).toInstant(),
  };
}

/** The same day some months later. January 31 gives the last day of February, and March 31 after it. */
export function monthsAfter(
  originalDay: Temporal.PlainDate,
  months: number,
): Temporal.PlainDate {
  return originalDay.add({ months });
}

/** The moment of a local date and time. It fails if that hour does not exist, or happens twice, in the zone. */
export function momentOf(
  localDateTime: string,
  timeZone: string,
): Temporal.Instant {
  return Temporal.PlainDateTime.from(localDateTime)
    .toZonedDateTime(timeZone, { disambiguation: "reject" })
    .toInstant();
}

/** The next time that a local hour happens. If the hour does not exist that day, it uses the next valid one. */
export function nextLocalTime(
  localTime: string,
  timeZone: string,
  now: Temporal.Instant,
): Temporal.Instant {
  const today = todayIn(timeZone, now);
  const candidate = today
    .toZonedDateTime({ timeZone, plainTime: localTime })
    .toInstant();
  if (Temporal.Instant.compare(candidate, now) > 0) return candidate;
  return today
    .add({ days: 1 })
    .toZonedDateTime({ timeZone, plainTime: localTime })
    .toInstant();
}

/** True if the name exists, such as `America/Bogota`. It rejects numbers, such as `-05:00`. */
export function isTimeZoneName(value: string): boolean {
  if (/^[+-]/.test(value)) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}
