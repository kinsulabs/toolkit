# Dates in JavaScript and TypeScript

## 1. Temporal, not `Date`
| Kind of date | Type of Temporal |
|---|---|
| Moment | `Temporal.Instant` |
| Day | `Temporal.PlainDate` |
| Local hour of an appointment | `Temporal.PlainDateTime`, with the name of its zone |

- Use `Date` only when a library asks for it. Never use `new Date("2026-12-31")` for a day: it becomes a moment in UTC,
  and in Bogotá it is December 30.
- Do not add another date library. If the project already has one, keep it, and ask before you change it.

**Where Temporal exists:** Node.js 26 or later has it. Browsers have it since December 2026, so the older ones do not.
Check the version of the project. If the backend uses an earlier Node.js, or the frontend uses Temporal, install
`temporal-polyfill` as `terminal` says, and import it once, before any other code:
```ts
import 'temporal-polyfill/global';
```
It does nothing where Temporal already exists. Always import `temporal-polyfill/global`, and not `Temporal` from
`temporal-polyfill`: in Node.js 26, that one ignored the false clock of Vitest.

`format-dates.ts` does not need Temporal, so a frontend that only shows dates does not install anything.

## 2. The two files
| Copy | To | Who uses it |
|---|---|---|
| `assets/dates.ts` | The backend, such as `src/dates/dates.ts` | Only the backend |
| `assets/format-dates.ts` | The frontend, such as `src/lib/format-dates.ts` | Screens. Also emails and PDF files, wherever they are made |

Copy only the functions that the task uses, with the style and the language of the code of the project. TypeScript 6
or later has the types of Temporal with `"lib": ["esnext"]`. In TypeScript 5, also add
`import 'temporal-polyfill/types/global';`.

```ts
const today = todayIn(company.timeZone, now);
const isOverdue = Temporal.PlainDate.compare(Temporal.PlainDate.from(invoice.dueDate), today) < 0;
```

- `now` enters at the edge, once for each request: `Temporal.Now.instant()`. The functions receive it.
- Compare with `Temporal.PlainDate.compare` or `Temporal.Instant.compare`. The operators `<` and `>` fail.

## 3. Drizzle and the `pg` library
```ts
paidAt: timestamp('paid_at', { withTimezone: true, mode: 'string' }),
dueDate: date('due_date', { mode: 'string' }),
```
- `Temporal.Instant.from()` and `Temporal.PlainDate.from()` read these texts. Before sending a moment in the API, use
  `Temporal.Instant.from(paidAt).toString()`, which ends in `Z`.
- **The `pg` library alone converts a `date` into a `Date` with the zone of the server,** so the day can change. In a
  query written by hand, ask for `due_date::text`.

## 4. Next.js
- The server reads `time_zone` and `format_locale` of the user, and gives them to the components. A component never
  asks the browser for them, except before the person signs in.
- With `next-intl`, return the same `timeZone` in `getRequestConfig`, so the dates inside translated texts agree. For
  every other date, use `format-dates.ts`: `next-intl` uses the language of the texts, and the user can have another
  format.
- "5 minutes ago" changes between the server and the browser. Calculate it with one `now` that the server sends.

## 5. Tests
- Give `now` to the function. It is simpler than changing the clock.
- In Playwright, open the page with another zone: `timezoneId: 'Asia/Tokyo'`. The date on the screen must be the one of
  the zone that the user saved.

Official pages:
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal
- https://next-intl.dev/docs/usage/configuration
- https://playwright.dev/docs/emulation
