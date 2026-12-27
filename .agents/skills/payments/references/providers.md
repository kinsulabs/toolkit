# What each provider does, and what it lacks

`stack` chooses the provider. This file says how to follow the rules of this skill with it. Reviewed with
the official pages in December 2026, **without an account.** They change often: open the official page
before you use a name of this file, and the page wins. The unit of the amounts of each provider, such as cents, is
in "Payment providers", in `references/storage.md` of `money`.

## 1. The table
| Rule | Stripe | Polar | Mercado Pago | Wompi (Colombia) |
|---|---|---|---|---|
| Where the business can be, in Latin America | Brazil and Mexico | Many countries, such as Argentina, Chile, Colombia, Mexico, and Peru. Not Brazil or Venezuela | Check its page | Colombia |
| Subscriptions | Yes | Yes | Yes | **No.** It saves the payment method, and you create each charge |
| Trial with a card | Yes | Yes, by default | Check its page | You do it |
| Difference when moving up | Yes, with a preview of the amount | Yes, but **without a public way to know the amount before.** See section 3 | **Not found.** A new amount starts in the next charge | You do it |
| Move down at the end of the period | Yes, with a schedule | Yes, `next_period` | A new amount in the next charge | You do it |
| Retries of a renewal | Yes, you choose them | Days 2, 7, 14, and 21 | Yes, with its own rules | **No** |
| Closing a payment page that nobody paid | Yes | **Not found.** It ends after 24 hours | Yes, in its orders | A payment link accepts an end date. Closing it before: not found |
| Key against repeated charges | Yes | Check its page | Check its page | A reference that cannot be repeated |
| Who is responsible for the sales taxes | The business | Polar, which sells for you | The business | The business |

## 2. Stripe
**Panel,** in test mode and also in real mode:
- [ ] Retries of failed payments: for 14 days, and then **cancel** the subscription.
- [ ] Disputed payments: do not let it cancel at once. The product stops the charges by itself, and a
      cancelled subscription cannot be opened again.
- [ ] Emails: choose which notices Stripe sends, and which ones the product sends.
- [ ] One endpoint for each environment, only with the types that you use.

**In the code:**
| For | Use |
|---|---|
| Showing the difference | The preview of the invoice, with `proration_date`. Send the same value when you apply it |
| Moving up only if it is paid | `proration_behavior=always_invoice` with `payment_behavior=pending_if_incomplete`. The change expires in 23 hours if nobody pays. Some payment methods do not allow it: check its page |
| Moving down | A schedule from the subscription (`from_subscription`): the current phase as it is, and a second one with the new price. **Send every value of the current phase,** because it removes what you leave out |
| Cancelling, and undoing it | `cancel_at_period_end`. If there is a schedule, release it first |
| Trial | `trial_period_days` works with its payment page. The new "trial offers" are what it recommends, but its payment page only accepts them in a private preview |
| Notice before the trial ends | `trial_will_end` arrives 3 days before by default. Change it in the panel, or use your own job for the 7 days |
| Leaving the payment page, and choosing another plan | Expire the Checkout Session. It works only while it is `open`: if it gives an error, ask for its state, because it can be paid. If the open attempt is moving up, void the invoice of that pending change |
| Knowing if there is an open chargeback | The list of disputes, which filters by payment and not by customer. `needs_response` and `under_review` are open. The ones that start with `warning_` are questions of the bank, not chargebacks yet |
| Chargeback open | Pause the collection of the payments, with `void`. The subscription still says "active", so save the chargeback in the copy. It continues to retry the invoices from before: void the ones that are open |
| New price | A new price, and a schedule for each subscription |
| Reading the state | Ask for the subscription. Do not order the messages by their date |

- When you change the price, send the ID of the item. Without it, it adds a second price, and charges both.
- It keeps each key at least 24 hours, and also repeats an error 500 that it saved.
- With methods that take days, such as some bank debits, the subscription is active before the money arrives.
  Offer only cards at the start, or wait for the paid invoice.

**States:** `trialing` and `active`, full. `past_due`, count the 14 days. `unpaid`, `canceled`, `paused`, and
`incomplete_expired`, closed. `incomplete`, no change.

**With the Better Auth plugin:** it creates the subscription, has one trial for each customer, and can change the
plan at the end of the period. It does not follow these rules by itself. Check in the installed version:
- Moving up uses `create_prorations` by default, which charges the difference **later.** Use `always_invoice`, and
  try it with a card that is rejected: if the plan changes without the payment, make that change with your own code.
- Its page does not mention repeated messages, a signed copy, or blocking the limits. This skill adds them.

**Try the time** with its simulations (test clocks): trials, renewals, and failures, without waiting. Its automatic
cancellation after a dispute does not work there.

## 3. Polar
**Panel:**
- [ ] "Prevent trial abuse", on. It comes off.
- [ ] Grace period: **14 days.** Without it, the access ends with the first failure.
- [ ] "Require credit card up front", on.
- [ ] Its email arrives 3 days before the end of the trial. Turn it off if the product sends the one of 7 days.

- Moving up: `invoice` charges at once, and applies only if the payment succeeds. The default, `prorate`, leaves the
  difference for the next invoice. Moving down: `next_period`. Write the value always,
  because the default can be changed in its panel.
- **Leaving the payment page:** its public API does not close one. Create the page with all the plans that the customer can
  choose, and change the product of the open page while it is `open`: it is the same attempt, with the new data. If not, they
  continue the open one, or wait until it ends. Keep "Allow multiple subscriptions" off, so a second one is rejected.
- Open chargebacks: its list of disputes filters by order and by state. `needs_response` and `under_review` are open, and
  `early_warning` is not one yet.
- To undo a scheduled move down, send `pending_update: null`. Any new change also replaces it.
- A new price only applies to new customers. To raise it for the current ones, update each subscription, with `next_period`.
  Try it in the sandbox with one customer first.
- It retries until day 21, after the 14 days of this skill. If one succeeds, the plan opens again. Say it in the notice of
  day 12: "If you do not want to continue, cancel".
- A credit stays for the next charges, and does not go back to the card.
- Messages: answer in less than 2 seconds. It tries 10 times, and after 10 failures in a row it **turns the endpoint
  off** and sends an email. Then the daily check is what keeps the copies correct.
- For its secret, use the version of the library that its page asks for: the format changed in September 2026.
- It sells in its own name, so it can also decide about refunds and chargebacks. Read its terms.

**To research each time: the exact amount before moving up.** On 27 December 2026, Polar calculates it, in
`POST /v1/subscriptions/{id}/change-preview` (`due_amount`, with taxes), but its code marks it as **private.** It is not in the
documentation or in the SDK, and it can change without notice. Its customer portal says "You'll be charged immediately",
without the number. We did not try any of them.
1. When you build the change of plan, look in its API reference and in its list of changes for a public preview. If it exists,
   use it, and tell the user.
2. **If there is none, stop.** Never show an approximate amount, and never charge one that the customer did not see.
3. Show these options, and let the user decide:

   | Option | What it means |
   |---|---|
   | Move up in the next renewal, with `next_period` | The customer sees the new price and the date. They wait for the new plan |
   | Ask Polar to open that preview, and wait | The rule of this skill, but it depends on Polar |
   | Another provider that gives the amount, if it works in the country | The rule of this skill, with more work |

4. Do not use the private address, even if it works in a test. If Polar changes it, the customers cannot move up.

## 4. Mercado Pago
- Moving up: there is no difference by days. Calculate it on the backend with `money`, show it, charge it as a **separate
  payment** with its own key, and change the amount of the subscription only when that payment is approved. If the second
  step fails, repeat it: the customer already paid. If this is too much for the project, offer moving up in the next renewal,
  and let the user decide.
- Leaving the payment page: an order can be cancelled only in `created` or `action_required`. In another state it gives an
  error: ask how it is, because it can be paid. If the project uses preferences and not orders, check its page.
- Cancelling is final, and there is no "at the end of the period" in what we read. Cancel in the provider so that it does
  not charge again, and keep the access until the end of the period that its last approved payment covers.
- A subscription that is paused for 90 days is cancelled, and several failures together can cancel it.
- The billing day goes from 1 to 28, and is chosen only at the start. This changes the rule of day 31 of `dates`: tell
  the user.
- Messages: check `x-signature`, answer in 22 seconds at most, and then ask for the payment or the subscription by its ID.
  It repeats every 15 minutes.

## 5. Wompi, and others without subscriptions
**You would build the subscriptions:** the calendar, the renewals, the retries, the difference, and the notices. Say it
to the user in the plan, with its cost, before starting. For a beginner, recommend a provider with subscriptions.

If they continue:
- A scheduled job creates each charge, with a reference for the company, the period, and the attempt, such as
  `<subscription>-2026-05-1`. Wompi rejects a reference that was already used (error 422).
- **Create the attempt 2 only when the attempt 1 is declined.** If there was no answer, or it is still pending, ask
  first: a new reference can charge twice.
- A payment link accepts only one approved payment (`single_use`) and an end date (`expires_at`). Use both, with a short time.
  To choose another plan before that, the person continues the open one, or waits until it ends.
- Retry on days 3, 7, and 12, only if the bank did not reject it forever. Stop on day 14.
- The provider is still the truth about **each payment.** The process that signs asks for the approved payments, and
  gives the period that they cover. A date that someone wrote in the database gives nothing.
- Wompi repeats a message 3 times in 24 hours, and signs it with a sum of its fields and the secret of events. Its date can
  be old in the last one: do not reject it for that, and use the state of the payment.

## 6. Another provider
Answer these questions with its official page, and write the answers in the plan:
1. Does it work in the country where the business is registered, and pay there?
2. Does it have a test mode, and can it move the time forward?
3. Does it accept a key against repeated charges? For how long?
4. How does it sign its messages, how many times does it repeat them, and can I ask for the current state?
5. Does it calculate the difference, and is the plan changed only if it is paid?
6. How does it retry a renewal, and what does it do at the end?
7. Can I close a payment page that nobody paid, and know if there is an open chargeback?
8. Can I save the ID of the company in the subscription?
9. How do refunds, chargebacks, and its fees work?

If one is missing, say how the product will cover it, or recommend another provider with `stack`.

Official pages:
- https://stripe.com/global and https://docs.stripe.com/billing/subscriptions/overview
- https://docs.stripe.com/billing/subscriptions/pending-updates
- https://docs.stripe.com/billing/subscriptions/subscription-schedules/use-cases
- https://docs.stripe.com/billing/subscriptions/trials/compare
- https://docs.stripe.com/api/checkout/sessions/expire and https://docs.stripe.com/api/disputes/list
- https://docs.stripe.com/billing/subscriptions/cancel and https://docs.stripe.com/billing/testing/test-clocks
- https://better-auth.com/docs/plugins/stripe
- https://polar.sh/docs/merchant-of-record/supported-countries
- https://polar.sh/docs/features/subscriptions/proration
- https://polar.sh/docs/features/subscriptions/failed-payments
- https://polar.sh/docs/features/subscriptions/manage and https://polar.sh/docs/features/checkout/session
- https://github.com/polarsource/polar/blob/main/server/polar/subscription/endpoints.py
- https://polar.sh/docs/features/subscriptions/trials
- https://www.mercadopago.com.ar/developers/es/docs/links-and-debts/additional-content/your-integrations/notifications/webhooks
- https://www.mercadopago.com.ar/developers/es/reference/online-payments/checkout-pro/cancel-order/post
- https://docs.wompi.co/en/docs/colombia/eventos/ and https://docs.wompi.co/en/docs/colombia/links-de-pago/
