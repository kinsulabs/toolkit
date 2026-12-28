---
name: effective-dates
description: Rules for what happens to the records that already exist when a setting they use changes, such as a price, a rate, a commission, a policy, or a value that a parent gives to its children. Covers from when a change applies, versions, open and closed records, recalculating, adjustments, and corrections. Use before creating or changing a setting that other records use, before recalculating saved results, or when an old record shows a value of today. Not for saving or showing dates and time zones, which belong to the dates skill.
license: MIT
compatibility: The rules work with any language, database, product, and AI agent. The SQL examples are for PostgreSQL 15 or later.
metadata:
  author: KinsuLabs
  version: "1.1"
---

# Effective date rules

Goal: a change of a setting affects only the records that it must, and any old result can always be explained.

Every product is different. The examples here are only examples: **find the settings and the records of this project, and
never copy a rule of another business.** What the product, `RULES.md`, or `docs/DECISIONS.md` already defines wins over the
defaults of this skill.

## The words
| Word | Meaning | Examples |
|---|---|---|
| **Setting** | A value that other records use | A price, a commission, a cancellation policy, the hours of a clinic |
| **Version** | The value of a setting from a date | 10% from January 1, and 12% from March 1 |
| **Record** | What used the setting | A sale, an invoice, a booking, a payslip, a grade |
| **Deciding date** | The date of the record that chooses the version | The day of the sale, of the delivery, or of the booking |
| **Open or closed** | If the result of the record can still change | See section 2 |

## Before you start
1. **Find who uses the setting:** the code, the queries, the reports, the files, the emails, and the other services.
2. **Look at how it is saved today.** If old records read the value of today, tell the user: each change is already
   rewriting the past.
3. **Classify the setting** with section 1, and **find which records are closed** with section 2.
4. Put both in the plan. Ask only what the project does not answer, with the questions of section 7.

If the product already works in another way, do not change it inside another task. Say what is different.

## 1. Which settings need this
Ask: "If this changes today, would someone need to know its value of last month, or should an old result stay the same?"

| Kind | Examples | What to do |
|---|---|---|
| **It only changes how something looks** | A name, a color, an order in a list | Change it. No versions |
| **It changes a result** | A price, a rate, a formula, a policy, a limit, a schedule | Versions with a date, and each record saves what it used |
| **It decides who can do something** | Roles, permissions, modules | From now, never in the past. What someone already did stays valid. Record it in the audit of `database` |
| **Another system decides it** | A paid plan, a tax rate | Follow its owner: `payments` or `money` |

- One setting can need both: the name of a product changes everywhere, but an issued invoice keeps the name it had.
- **A formula in the code is also a setting.** If it changes, the closed records keep their result. Save the result, not
  only the values to calculate it.
- Do not add versions to a setting only in case. If nobody needs its past, a field is enough.

## 2. Open and closed records
Each product decides what closes a record. Look for it: a state, a payment, an issued document, a closed period, a file
that was sent, or a person who already acted because of the result.

| Record | Examples | When the setting changes |
|---|---|---|
| **Open** | A draft, a cart, a period that is still running | It can be recalculated, after the person sees the before and the after |
| **Closed** | Paid, issued, delivered, approved, reported | It is not edited. If the change must reach it, a person with permission confirms an **adjustment** |

- **An adjustment is a new record with the difference,** and it points to the original. The original stays as it was.
- **Reopening or replacing a closed record** exists only if the product needs it, with its own permission and a
  reason. An example is an issued invoice that nobody paid: it is cancelled, and a new one replaces it. It is not
  possible when the result already left the product, such as a payment or a report to an authority.
- **An agreement can also freeze an open record.** A booking can keep the policy that the customer accepted, and an order
  its price. If someone accepted a condition, a change does not reach them without the user's decision.
- An authority or a law can require its own form of correction. `compliance` says how to find it. Do not invent it.
- If you cannot tell whether a record is closed, treat it as closed, and ask.

## 3. Three rules for the data
1. **The setting keeps its versions.** A change adds one, and never writes over the last one.
2. **Each closed record saves what it used:** the value, the version, and the result. Screens and reports read that, and
   never calculate the past with the value of today.
3. **One function finds the version** for a deciding date. No other file searches it alone. If there is no version for that
   date, it stops with an error. It never supposes zero or the newest one.

Read `references/database.md` before creating the tables.

## 4. When a person changes the setting
1. **Ask from when it applies.** Never recalculate everything in silence, and never save without a date.
2. **Choose the options with the user for each product.** There is no correct date for all: it can be now, the next
   period, the next renewal, or a date that the person writes. Show only the ones that make sense.
3. **How far back:** by default, up to the first open record that this person can see and edit. An earlier date, or
   closed records after it, needs the permission to create adjustments.
4. **Show what will happen before the yes.** The backend calculates it, and the screen only shows it:

<example>
**Commission: from 10% to 12%, from March 1**

| Sales | How many | What happens |
|---|---|---|
| Before March 1 | 340 | Nothing changes |
| Open, from March 1 | 25 | Recalculated: from $ 500 to $ 600 in total |
| Closed, from March 1 | 12 | They stay the same. You can create adjustments for $ 48 |
| Of 3 sellers with their own commission | 9 | Nothing changes |
</example>

5. **After the yes, check it again.** If the numbers or the versions are not the ones that the person saw, do not
   apply it: show them again.
6. **Save who, when, why, and what they chose** about the closed records.

| Case | What to do |
|---|---|
| **A date in the future** | Save the version now. It starts alone, because each record searches its own date. Show it as "scheduled", and let them cancel it |
| **There is already a later version** | The new one applies only until that one starts. Show it: "12% from March 1 to June 30. From July 1, the 15% that you already scheduled" |
| **Another change already starts that day** | The new one replaces it, also if nobody made a mistake. Say it before the yes: "There is already 12% from March 1. If you continue, 15% replaces it" |
| **It is only for some time** | Ask for the last day, and save the return to the normal value in the same change: "15% from March 1 to March 31. From April 1, 10% again" |
| **The date is in the middle of a period** | Decide with the user: wait for the next period, use the value of the start, or divide the period. Dividing is the most difficult, so do it only if they need it |
| **Many records** | Follow `references/recalculation.md` |

## 5. A change and a correction are different
The screen offers both, because the person knows which one it is:

| | The value changed | The value was wrong |
|---|---|---|
| Example | "We agreed 12% from March" | "I wrote 21%, and it was always 12%" |
| Versions | Adds one. It replaces another only if both start the same day | Replaces the wrong one |
| Open records | Recalculated from the date | Recalculated in all the time of that version |
| Closed records | They stay, or an adjustment | The same. A mistake does not give permission to edit them |

Never delete a version that was replaced: keep it marked. It explains why a closed record has that result.

## 6. Values that a child inherits
A parent, such as a company, gives a value to its children, such as its branches or its members.

1. **The child does not copy the value.** While it has no value of its own, it reads the one of its parent, so there is
   only one place to change.
2. **By default, the child's own value wins,** and a change of the parent does not touch it. The screen says how many
   have their own.
3. **"Use the value of the company" is an option,** different from writing the same number. With the option, the next
   change arrives. With the number, it does not.
4. The value of the child has versions too. Going back to the parent is also a change with a date.
5. **If a child moves to another parent,** its closed records stay as they are. Ask from when it uses the values of the new one.

Some products need the opposite, such as a limit that nobody can pass. Ask when the setting is a maximum, a minimum, or an
obligation.

## 7. What to ask, in simple words
| To decide | Ask |
|---|---|
| Closed | "When can a sale no longer change: when it is paid, when the month closes, or never?" |
| Deciding date | "If the sale was in February and it was paid in March, which commission does it use?" |
| The past | "If someone writes a date in the past, what should happen with what was already paid?" |
| Permission | "Who can approve an adjustment?" |
| Inherited values | "If the company changes it, should it also change for the people with their own value?" |

Always give your recommendation, with an example of their product and real numbers.

## Related skills
Each one owns its topic. Do not repeat or change its rules here.

| Topic | Skill | If you cannot find it |
|---|---|---|
| Tables, migrations, permissions, audit, and changing existing data | `database` | Show the change, and wait for a yes |
| Whose day it is, and when a date starts | `dates` | Ask whose day it is |
| Rounding, taxes, and amounts | `money` | Whole numbers in the smallest unit, with the currency |
| Prices and limits of a plan that people pay | `payments` | The payment provider decides. Never charge a difference without a clear yes |
| Legal form of a correction, and how long the versions are kept | `compliance` | Ask the user. Do not invent it |
| Checking the permission and the date in the server | `security` | Check them in every request |
| Plan, decisions, and when the tests run | `tracking` | Show a short plan and wait for a yes |

## Tests
Never depend on the real clock. Write the cases that apply, with the settings of the project:

| Case | Correct result |
|---|---|
| The day before, the same day, and the day after the start | Old, new, new |
| A new version with a past date, and a closed record after it | The record does not change |
| The same adjustment is confirmed twice | Only one exists |
| Two changes over the same closed record | The original plus its adjustments gives the last correct result |
| A version between two that exist | It ends when the next one starts |
| A second change with the same start, also a new value | Only the second one applies. The first one stays as replaced, and the screen said it before the yes |
| A temporary value: the day before, its first day, its last day, and the day after | Normal, temporary, temporary, normal again |
| The temporary value is cancelled, also when it had replaced a version of the same day | The normal one applies on all the days |
| With `valid_to`, a new version after one that has no end | The previous one ends when the new one starts, without an error |
| A record closes while someone changes the setting | It has one complete version, and the other person sees the new numbers |
| No version for that date | An error, and nothing is saved |
| The parent changes, and a child has its own value | The child does not change |
| A person without the permission sends a past date to the server | Rejected |

## Before you show the change
- [ ] The plan says the kind of each setting, what closes a record, and the deciding date.
- [ ] No screen, report, or file calculates a closed record with the value of today.
- [ ] The person sees what changes, and how many records, before the yes.
- [ ] No path edits a closed record, except one that the user approved.
- [ ] It is recorded who made each change, when, and why.
