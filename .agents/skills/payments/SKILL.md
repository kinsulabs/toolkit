---
name: payments
description: Rules for charging safely with subscriptions or single payments, including free trials, moving up or down a plan, proration, cancelling, failed renewals, refunds, chargebacks, price changes, idempotency, webhooks, and the limits of each plan in the frontend, the backend, and the database. Use when planning, building, reviewing, or fixing anything that charges a customer, changes a plan, receives messages from a payment provider, or allows or blocks something because of the plan.
license: MIT
compatibility: Works with any payment provider, stack, and AI agent. The examples use Node.js 22 or later and PostgreSQL 15 or later.
metadata:
  author: KinsuLabs
  version: "1.1"
---

# Payment rules

Goal: nobody is charged twice or by surprise, nobody loses their work because of a payment, and only
who paid has the paid plan.

This skill does not choose the provider, the prices, or what each plan includes. The user decides that.
It is not legal advice.

## Order of work
1. Run the quick check.
2. Read the files of `references/` that the task needs, and no others.
3. Put "What the plan must show" in the plan of the task, and wait for the yes.
4. Build it with the test mode of the provider.
5. Try by hand, in test mode, the list "Tests" of the files you read, and write it also as automatic tests, if the project
   has a tool. Those run after the user confirms, as `tracking` says. Add the payments part to the final message.

A minimal change, as `tracking` defines it, does not need this skill. A change of an amount, a limit, a
date, or an access is never minimal.

## Quick check
Run it once per task:
1. Read "Payments", "How people get access", "Several companies with separate data", "Roles",
   "Countries", "Database", and "Scheduled and background jobs" in `PROJECT.md`. If one that you need is
   `[TO FILL]`, ask with the `stack` skill.
2. If "Payments" is "Not used", stop, and tell the user.
3. Look for what exists: the library of the provider, the tables, the endpoint that receives its
   messages, and the file with the plans. Do not build a second one.
4. Check that the keys are of **test mode,** by the name of the variable and its environment, as
   `secrets` says. Never print a key. If you cannot tell, treat it as real money and ask.
5. Check that something can run every day, such as a scheduled job. The daily check needs it.
6. Open `references/providers.md`, and check what this provider does not do.

## Which file to read
| When | Read |
|---|---|
| Free trial, first payment, moving up or down, cancelling, monthly or yearly, or a new price | `references/subscriptions.md` |
| A renewal that fails, a refund, or a chargeback | `references/payment-problems.md` |
| Creating a charge, receiving messages of the provider, or saving who paid | `references/provider-messages.md` |
| What each plan allows, how much is used, or what is blocked | `references/limits.md` |
| Connecting or changing the provider, or when it does not do something that a rule needs | `references/providers.md` |

For the first subscription of a project, read all of them. For a single payment without plans, read
`provider-messages.md`, `providers.md`, and the refunds and chargebacks of `payment-problems.md`.

## Related skills
Each one owns its topic. Do not repeat or change its rules here.

| Topic | Skill | If you cannot find it |
|---|---|---|
| Plan, questions, decisions, when the tests run, and final message | `tracking` | Show a short plan and wait for a yes |
| Choosing the provider | `stack` | Ask the user |
| Amounts, rounding, discounts, taxes, the unit that each provider expects, and how they are shown | `money` | Save whole numbers in the smallest unit, with the currency. Show the amount of the provider, and never calculate it again |
| The day of each charge, short months, time zones, and when a daily or monthly limit starts again | `dates` | Save moments in UTC. The date of the provider is the correct one |
| Tables, roles, modules, transactions, and row security | `database` | The database rejects what is not allowed |
| Settings that are not a plan or its price, and the records that used them | `effective-dates` | The closed ones never change |
| Keys of the provider and of the seal | `secrets` | Never write one in the code or the chat |
| Webhooks, attempts per hour, and access to each record | `security` | Check the signature, and check the permission in every request |
| Invoices, consumer laws, and how long data is kept | `compliance` | Ask the user. Do not invent a period |

## Rules that always apply
1. **The provider is the only truth about who paid.** The database keeps a signed copy of its answer.
2. **Coming back from the payment page activates nothing.** Only the answer of the provider to the
   server does.
3. **Nothing is charged twice.** Each attempt has one key, and a retry uses the same one.
4. **Nobody is surprised.** Before a yes, show the exact amount, the date, and what will change. Never show an
   approximate amount, and never charge one that the customer did not see.
5. **The plan changes only if the payment succeeds.**
6. **A payment problem never deletes data.** It closes functions, and the person can always see and
   export what they have.
7. **The frontend is dumb.** The backend sends the amounts, the use, the limits, and what is allowed,
   already calculated. The frontend only shows them.
8. **Paid access is closed by default.** If the copy is missing, expired, or was changed by hand, there is
   no paid access until the provider answers.
9. **The card never touches the product.** Use the page or the component of the provider.
10. **You never move real money.** Do not charge, refund, cancel, or change prices with real keys. Prepare
    it, and the user or the published product does it.

## What to ask, in simple words
Ask it with the other questions of `tracking`, only what the files do not answer. Always show the
recommended answer. The numbers of this skill are the **starting values of KinsuLabs**, not a standard.

| To decide | Ask | Recommended |
|---|---|---|
| Who pays | "Does each person pay, or the company for its team?" | The company, if there are several |
| Free plan | "When someone stops paying, is there a free plan?" | If not, they can only see, export, and pay |
| Limits | "How many projects, people, or files does each plan include?" | One table with all the plans |
| Trial | "Do you want a free trial?" | 14 days, always with a card |
| Yearly | "Do you also sell by the year?" | The user decides |
| Who can pay | "Who can change the plan?" | Only the owner of the company |

Never ask a beginner about proration, idempotency, or webhooks. Follow the rules, and explain the
result: "They pay only the difference for the days that are left".

## What the plan must show
- **The plans:** price, currency, period, and limits, in one table.
- **What the customer sees** before paying, before moving down, and when a payment fails.
- **What closes, and when,** if they stop paying.
- **The messages of the provider** that the product receives, and what each one does.
- **What this provider does not do,** and how the product covers it.
- **The laws to check** for the countries of `PROJECT.md`.
- **What the user must do** in the panel of the provider, step by step.

Add these criteria if the task touches them:
- [ ] The amount on the screen before the yes is the one that was charged.
- [ ] The same attempt sent twice creates one charge.
- [ ] Leaving the payment page and choosing another plan leaves only one payment open.
- [ ] The same message received twice changes nothing the second time.
- [ ] Opening the "payment completed" page by hand does not give access.
- [ ] A plan changed by hand in the database closes the paid access.
- [ ] Two people creating at the same time cannot pass the limit.
- [ ] After moving down, nothing was deleted.

## Before real money
Show this list to the user. They do it, and you check what you can:
- [ ] The real keys are only in the production environment, as `secrets` says.
- [ ] The endpoint of production is registered in the provider, with its own secret.
- [ ] The options of the panel in `references/providers.md` are set in production too. Test mode and
      real mode have different ones.
- [ ] The daily check runs, and a failure sends an alert to a person.
- [ ] The terms, the prices with taxes, and the way to cancel are published, as `compliance` says.
- [ ] The user made one real purchase with their own card, and refunded it.

## After finishing
Do not send a separate report. The final message of `tracking` has a part for payments: what is charged
and when, what was tried in test mode, what nobody tried yet, and what is missing before real money. Never
say that a provider works if you did not try it with an account.

Official pages:
- https://docs.stripe.com/billing/subscriptions/overview
- https://polar.sh/docs/features/subscriptions/proration
- https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html
