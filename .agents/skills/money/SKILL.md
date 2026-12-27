---
name: money
description: Rules for amounts of money, including how to save, send, show, type, round, split, convert, and tax them, with one shared module, the currencies of Latin America, and large amounts. Use before creating or changing a price, a total, a tax, a discount, an invoice, a currency, or an exchange rate, before showing or asking for an amount in a screen, an email, or a PDF, or when a total is wrong by a few cents.
license: MIT
compatibility: The rules work with any language and any AI agent. The included module is TypeScript, for Node.js 20 or later and current browsers. The SQL examples are for PostgreSQL.
metadata:
  author: KinsuLabs
  version: "1.1"
---

# Money rules

Goal: every amount is exact, says its currency, and looks the same in the complete product.

This skill does not charge anyone and does not decide which taxes apply.

## Quick check
Run it once per task:
1. Read "Countries", "Several companies with separate data", "Frontend", and "Backend" in `PROJECT.md`. If you
   need one that is `[TO FILL]`, ask.
2. Search the project for a module that already shows or calculates money. Use it, and do not create a second one.
3. Look at how the amounts are saved today. If the project already uses another way, keep it, tell the user what is
   different, and change it only in its own task, with a yes.
4. If there is no module, copy `assets/money/`, as `references/format.md` says.

## Rules
1. **An amount is a whole number and its currency.** Save it in the smallest unit: 1,250.50 USD is `125050` and `USD`.
   Never use a decimal `number`, `float`, or `real`, and never save an amount without its currency.
2. **The decimals of a currency live in one table,** `currencies.ts`. Never suppose two: CLP and PYG have none.
   Never take them from the browser, because they change between versions.
3. **One module shows every amount,** in screens, emails, and PDF files. No screen gives its own format.
4. **Large amounts are shown complete.** The short form is only for charts and summaries, and in Spanish it says
   "millones", never "B".
5. **COP is saved with two decimals, and shown and charged in whole pesos.** What the person sees is what they pay.
   The difference of the rounding has its own field. If a payment provider calculates the amount, such as the difference of
   a change of plan, show and charge its exact number, also with cents.
6. **The backend calculates.** Totals, taxes, discounts, and conversions never come from the browser. The frontend only
   shows an amount, and reads what a person types.
7. **Round once, at the end of each line.** Half goes up, unless the invoice rules of the country say another thing.
8. **The parts always add up to the total.** Divide only with `splitMoney`.
9. **Never join two currencies.** Convert first, and save the original amount, the rate, and its date.
10. **A closed record does not change,** such as a paid sale. A new price or tax applies to new records, and to the open
    ones only as `effective-dates` says. A new main currency applies only to new records. A refund uses
    the amounts of the original sale.
11. **If what a person typed is not clear, reject it.** Never guess if `1.250` is one thousand or one.

## Which file to read
| When | Read |
|---|---|
| Creating a field for an amount, sending it by an API, or connecting a payment provider | `references/storage.md` |
| Showing an amount, asking for one, or letting the user choose the format or the currency | `references/format.md` |
| Adding, dividing, discounting, rounding, converting, or refunding | `references/calculations.md` |
| Anything with a tax, or deciding if a price includes it | `references/taxes.md` |

## Related skills
Each one owns its topic. Do not repeat or change its rules here.

| Topic | Skill | If you cannot find it |
|---|---|---|
| Tables, migrations, and the table of preferences | `database` | Show the change, and wait for a yes |
| Validating what arrives, and never trusting a price of the browser | `security` | The server looks for the price |
| Laws of each country, and how long an invoice is kept | `compliance` | Ask the user. Do not invent a rule |
| Plan, questions, decisions, and when the tests run | `tracking` | Show a short plan and wait for a yes |
| Charging, subscriptions, and what the person sees before paying | `payments` | Show the exact amount before the yes |
| The first and the last day of a rate, and the day of a report | `dates` | Ask whose day it is |
| A price or a rate that changes, and the records that used it | `effective-dates` | The closed ones never change |
| Linter, and where each responsibility goes | `code-quality` | Follow the project |

## What to ask, in simple words
Ask only what `PROJECT.md` and the code do not answer, and always say what you recommend.

| To decide | Ask |
|---|---|
| Currencies | "Will you sell in one currency or in several?" |
| Who buys | "Do you sell to people, to companies, or to both?" It decides if the price includes the tax |
| Taxes | "Which taxes do you charge, and did your accountant confirm them?" |
| Another currency | "Do people need to see an approximate price in their own currency?" Recommend no, until someone asks for it |

## Review before finishing
- [ ] No amount is saved or calculated with decimals of JavaScript, and each one has its currency.
- [ ] No screen, email, or PDF gives format to money outside the module.
- [ ] The total is the sum of its lines, also with discounts and taxes.
- [ ] The tests cover zero, one cent, a very large amount, a division that is not exact, and a currency without decimals.
- [ ] A form was tried with the separators of the countries of `PROJECT.md`, and with an unclear value.
