---
name: dates
description: Rules for saving, calculating, and showing dates, times, and time zones, including deadlines, daily reports, appointments, reminders, billing days, and the time zone that each user chooses. Use before creating a date field, filtering or grouping by day, deciding what is today or overdue, converting between time zones, or showing a date.
license: MIT
compatibility: The rules work with any language, database, and AI agent. The included files are for JavaScript and TypeScript with Temporal, and the SQL examples are for PostgreSQL.
metadata:
  author: KinsuLabs
  version: "1.1"
---

# Date and time rules

Goal: everyone sees the correct day and hour, wherever they are, and a change of time zone never changes the data.

## Before you start
1. Read the date fields and the date functions that the project already has. If they work in another way, do not
   change them inside another task. Tell the user what is different.
2. Classify each date of the task with the table of section 1.
3. For each rule that depends on a day, find its owner in section 2. Choose it yourself from the product, and show it
   in the plan. Ask only if two owners make sense.

## 1. Three kinds of date
| Kind | Example | Save | Send in the API |
|---|---|---|---|
| **Moment:** when something happened or will expire | A payment, a sign-in, the end of a session | `timestamptz`, in UTC | `2027-01-01T01:00:00Z` |
| **Day:** a date without time | A birthday, the due date of an invoice | `date`. Never convert it | `2026-12-31` |
| **Future appointment:** an hour agreed in a place | "March 15, 9:00 in Santiago" | The local date and time, the name of the zone, and the calculated moment | The three fields |

- **Why an appointment needs the three:** countries change their clocks, sometimes with days of notice. With only the
  moment in UTC, the appointment would move one hour. What the person agreed is the local hour.
- **Save the name of the zone,** such as `America/Santiago`. Never a number, such as `-03:00`, because it changes during
  the year.
- For the columns and the queries, read `references/database.md`.

## 2. Each day has an owner
"Today", "this month", and "overdue" depend on a time zone. Use the one of the owner of that day:

| The day belongs to | Time zone | Examples |
|---|---|---|
| A person | The one the user chose | Habits, reminders, "my tasks of today" |
| A team | The company | Sales of the day, closing the month, overdue invoices |
| A physical place | The place | A medical appointment, a reservation, a flight |

- One application can use the three. Decide it for each function, not once for everything.
- The zone of the server is never the owner.
- A report of the company shows the same total to everyone, and says its zone: "Bogotá time".
- With several companies, each one has its own `time_zone`.

## 3. The user always chooses their time zone
Every web application with accounts has this option in the settings.
1. At sign-up, detect it with `Intl.DateTimeFormat().resolvedOptions().timeZone`, check it in the server, and save it.
2. In the settings, show a list of cities with a search: "Bogotá (UTC-5)". Never only the number.
3. If the browser later has another zone, ask: "It looks like you are in Madrid. Do you want to change your time zone?"
   Never change it alone.
4. A change affects how the moments are shown, and the days of that person from now on. It never changes days already
   recorded, or the totals of the company.
5. If there is a daily limit, the new zone starts with the next reset. This way nobody gets extra uses by changing it.

Before the person signs in, use the zone of the browser, only to show.

## 4. Who does what
`code-quality` says what the backend calculates and what the frontend shows. For dates:

| Part | Does | Never |
|---|---|---|
| **Database** | Saves in UTC, and groups by day with the zone it receives | Chooses the zone |
| **Backend** | Finds the owner, and calculates today, what is overdue, ranges, and the next date. Sends the result: `"isOverdue": false` | Sends a finished text, such as "Dec 31, 2026", or trusts the clock of the browser |
| **Frontend** | Shows the date with the zone and the format it receives | Decides if something expired, or what day it is |

- When a person writes a date and time, the frontend sends what they wrote and the zone. The backend converts it.
- **All the calculations live in one module,** and all the formats in another one. No other file does its own. In
  JavaScript or TypeScript, copy the two files of `assets/`, as `references/javascript.md` says.
- An email, a PDF, or a file to download is also a screen: give it the zone and the format of who receives it.

## 5. Calculations
1. **A range includes the start and not the end:** `>= start` and `< end`. For December 31, the end is the first moment
   of January 1. Never use `23:59:59` or `BETWEEN` with moments.
2. **A day does not always have 24 hours.** To move days or months, use the calendar in the zone of the owner. To move
   hours, use the moment. "Valid for 24 hours" and "valid until tomorrow" are different: ask which one the user wants.
3. **Monthly charges and other monthly dates:** save the original day, and calculate each date from it. January 31 gives
   February 28, March 31, and April 30. Never add a month to the last date, because it would stay on the 28.
4. **If a payment provider charges, its date is the correct one.** Save the moment it sends, and do not calculate
   another one.
5. **What happens alone at an hour,** such as a reminder, uses the zone of its owner. Calculate the next time from the
   local hour, never by adding 24 hours.
6. **An hour can be missing or happen twice** when the clock changes. If a person chose it, show the problem and let them
   choose another one. If it is automatic, use the next valid hour.

## 6. Showing dates
- Write the month as a word: "Apr 3, 2026". The date 3/4 is April 3 in Colombia and March 4 in the United States.
- Use the format of the user, `format_locale`. It can be different from the language of the texts.
- The server and the browser use the same saved zone and format. If each one uses its own, they show different days.
- If the zone of what you show is not the one of the reader, write it: "9:00 a.m., Santiago time".
- "5 minutes ago" is good for recent things. Show the exact date too, for example when the pointer is over it.

## Related skills
| Topic | Skill |
|---|---|
| Creating the fields, and the table `user_preferences` | `database` |
| Amounts, taxes, and rounding | `money` |
| From which day a setting changes, and the records that used it | `effective-dates` |
| Free trials, renewals, and the limits of each plan | `payments` |
| How long data is kept, and minors | `compliance` |
| When the tests run | `tracking` |

## Tests
Never depend on the real clock: each function receives "now". Write the cases that apply:

| Case | Data | Correct result |
|---|---|---|
| UTC is already tomorrow | `2027-01-01T01:00:00Z` in `America/Bogota` | December 31 |
| Two people, one moment | The same one in `Europe/Madrid` | January 1 |
| Short month | Monthly, from January 31, 2027 | February 28, and then March 31 |
| Leap year | Yearly, from February 29, 2028 | February 28, 2029, and February 29, 2032 |
| Day of 23 hours | September 6, 2026, in `America/Santiago` | The range has 23 hours |
| Missing hour | `2026-09-06T00:30` in `America/Santiago` | Rejected if a person chose it |
| Birthday | `1990-05-15`, seen from Bogotá and Tokyo | May 15 in both |

Run the tests also with the computer in another zone, such as `TZ=Asia/Tokyo`. If the result changes, some code uses the
zone of the computer.

## Before you show the change
- [ ] Each date has a kind, and each rule of a day has an owner in the plan.
- [ ] No calculation uses the zone of the server or of the browser.
- [ ] No file calculates or formats dates outside the two modules.
- [ ] The user can choose their time zone in the settings.
