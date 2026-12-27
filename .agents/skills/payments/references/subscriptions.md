# Subscriptions: from the trial to the cancellation

The numbers of days are the starting values of KinsuLabs. Keep them in one file of the project.

## 1. Summary
| The customer | When it changes | What is charged |
|---|---|---|
| Starts a trial | Now | Nothing. The card is saved, and charged when the 14 days end |
| Moves up | Now, if the payment succeeds | Only the difference for the days that are left |
| Goes from monthly to yearly | Now, if the payment succeeds | The year, minus the days not used |
| Moves down | At the end of the paid period | Nothing now. The lower price from the next renewal |
| Goes from yearly to monthly | At the end of the year | Nothing now |
| Cancels | At the end of the paid period | Nothing more. No refund, except section 2 of `payment-problems.md` |
| Changes their mind before that date | Now | Nothing. The change is removed |

- **One subscription for each company,** or for each person if there are no companies. Before opening the
  payment page, ask the provider if there is an active one or an open chargeback, and close the page that they left open, as
  section 1 of `provider-messages.md` says. The second is a change of plan, never a second purchase.
- Only the role that the user chose can do this. Check it on the server.
- With a payment that failed and is still pending, the customer pays it before moving up.

## 2. Free trial
1. **Always ask for the card at the start,** on the page of the provider.
2. Next to the button, show: how many days are free, the date of the first charge, the amount, and how
   to cancel. A saved card without this text brings chargebacks.
3. **One trial for each company,** with a verified email. Save that it was used, and turn on the
   protection of the provider, because someone can create another company.
4. **Send a notice 7 days before the charge,** with the date, the amount, and the link to cancel.
5. If they cancel, the trial continues until its last day, and nothing is charged.
6. When the 14 days end, the provider charges. If it cannot, there are no more free days: go to the free
   plan, or to **see, export, and pay** if there is no free plan.

The 14 days of section 1 of `payment-problems.md` are for a **renewal** that fails. They do not apply to
the first charge after a trial.

## 3. Moving up
1. The backend asks the provider for a **preview** of the change, and sends it to the frontend.
2. Show: "Today you pay X. From <date>, you pay Y each month".
3. With the yes, apply it with **the same moment of calculation** as the preview, so that the amount
   does not change in between.
4. Charge at once. The provider applies the plan **only if the payment succeeds.** If it fails or the bank
   asks for a confirmation, the customer keeps the plan they had.
5. When the provider confirms, save the copy, and open the new limits.

- If too much time passed since the preview, or the plan changed, make another preview and show it. Use
  15 minutes.
- **Never calculate the difference yourself** if the provider gives it. Show and save its number.
- **Never show an approximate amount,** and never charge one that the customer did not see. If the provider does not give
  the amount before the change, stop, and show the user the options of `providers.md`.
- If a move down was scheduled, moving up removes it. Say it on the screen.

## 4. Moving down or cancelling
1. The backend compares the use with the limits of the new plan, and sends what will be over.
2. **Show the exact numbers before the yes:** "On May 3 you go to Basic. You have 12 projects, and Basic
   includes 5. Nothing is deleted. You can see, edit, and export the 12, but not create new ones".
3. If there are too many members, the owner chooses who stays. See section 5 of `limits.md`.
4. Schedule the change **in the provider,** for the end of the period. Do not keep the date only in the
   database.
5. Send an email with the date, and show it in the settings, with a button to undo it.
6. On that date, when the provider confirms, save the copy and apply the new limits.

- **Cancelling is as easy as subscribing:** in the settings, without writing to support. One question
  about the reason is fine, if they can skip it.
- Closing the account cancels the subscription in the provider **before** deleting any data. Without it, the
  provider keeps charging someone who has no account.

## 5. Raising the price
1. The new price is for **all** the customers, with **one month of notice** at least.
2. Each one pays it from their first renewal after that month, never in the middle of a period. A yearly
   customer pays it when their year ends.
3. The notice says the old price, the new one, the date for that customer, and how to cancel.
4. Create a new price in the provider. Never edit the old one, because it explains the past invoices.
5. Schedule the change of each subscription in small groups, with one key for each one, and save which
   ones are ready. If it stops in the middle, it continues without repeating.
6. Prepare it, and show how many customers it affects. **The user starts it.**

A promise wins over this rule, such as "this price forever". Ask the user if they made one.

## 6. Notices
| When | What it says |
|---|---|
| 7 days before the trial ends | Date, amount, and how to cancel |
| 7 days before a yearly renewal, in every country | Date, amount, and how to cancel |
| 7 days before **each** renewal, also monthly, if the customer is in Mexico or in another country that asks for it | Date, amount, and how to cancel |
| One month before a new price | Old price, new price, date, and how to cancel |
| Moving up, moving down, or cancelling | What changed, and from which date |
| A payment that fails | See section 1 of `payment-problems.md` |

Send each notice once: save which one was sent, for which period. If the provider already sends one, choose
one of the two, so the customer does not receive both.

## 7. Laws that win over these rules
Check the countries of `PROJECT.md` with `compliance`. Two examples:

| Country | What it asks | Checked |
|---|---|---|
| Mexico, LFPC, article 76 Bis | Clear consent for automatic charges, a notice at least 5 calendar days before an automatic renewal, with the option to cancel without a penalty, and a way to cancel immediately. **It does not separate monthly from yearly, so send the notice in both** | December 2026 |
| Colombia, Ley 1480 of 2011, article 47 | 5 business days to withdraw from a distance sale, with exceptions. Ley 2439 of 2024 changed that law, so read the current text | Only the text of 2011 |

Save the country of each customer who pays, because the notices depend on it. "Cancelling
immediately" stops the next charge at once. If the law also asks to return the unused days, the law wins.

## Tests
| Try | Expected |
|---|---|
| Move up with a card that is rejected | The old plan stays, and nothing is charged |
| Press "Move up" twice | One charge |
| Compare the amount on the screen with the one that the provider charged | The same |
| Move down, and look at the plan the same day | The old plan until the date |
| Move down, and then undo it | The next renewal has the old price |
| Move up with a move down scheduled | Only the new plan is left |
| End a trial with a good card, a rejected card, and cancelled | Paid plan, free plan, and free plan |
| A second trial with the same company | Not offered |
| A monthly renewal of a customer in Mexico | One notice, 7 days before |
| Start a charge on day 31 | What `dates` says for short months |

Official pages:
- https://docs.stripe.com/billing/subscriptions/prorations
- https://docs.stripe.com/billing/subscriptions/pending-updates
- https://docs.stripe.com/billing/subscriptions/subscription-schedules/use-cases
- https://docs.stripe.com/billing/subscriptions/trials/manage-trial-compliance
- https://docs.stripe.com/billing/subscriptions/cancel
