# Payment problems: failed renewals, refunds, and chargebacks

The numbers of days are the starting values of KinsuLabs. The law of the country wins.

## 1. A renewal that fails
Most failures are not on purpose: an expired card, or no money that day.

| Day | What happens |
|---|---|
| 1 | The payment fails. Access stays normal. First notice, with a link to change the card |
| 1 to 14 | The provider tries again by itself. Notices on days 7 and 12, with the date when access changes |
| Any day | If it is paid, everything continues, and the notices stop |
| 15 | The paid plan ends. The customer goes to the free plan, with the rules of `limits.md`. Without a free plan, they can only **see, export, and pay** |

- **Day 1 is the first failure of that invoice.** Take its date from the provider, such as the one of the invoice, and never
  from the database, where someone could move it. Do not count again with each retry.
- **Let the provider retry.** Do not write your own retries if it has them: together they charge more
  times than the bank accepts.
- Set the panel of the provider so that its retries match these 14 days. See `providers.md`.
- Inside the product, show the notice only to who can pay. The other members do not need to know.
- If it is paid after day 15, open the paid plan again. Nothing was deleted.
- "See, export, and pay" is `read_only` in the copy. It is for each person with what their role already
  allowed. Closing the account also works.

## 2. Refunds
| When they ask | What to do |
|---|---|
| In the first 14 days after the **first payment** | Return all of that payment |
| In the first 14 days after a **yearly renewal** | Return all of that payment |
| Later, or for another charge | A person of the team decides. Save who, when, and why |

1. Check on the server that the payment belongs to that company, and that it was not returned before.
2. Ask the provider for the refund, with a key, as section 1 of `provider-messages.md` says.
3. Show "Refund in process". **It is not finished until the provider confirms,** and it can also fail.
4. When it confirms a full refund, cancel the subscription in the provider, and close the paid access.
5. Save the amount that the provider returned. Use the saved amounts of the original charge, as `money` says.

- The money goes back to the same payment method. Never offer another one, because it is a common fraud.
- Tell the user that the provider may not return its fee.
- A member of the team needs a permission to refund, and each refund goes to the audit, as `database` says.
- With a chargeback open for the same payment, do not refund: the customer could receive the money twice.

## 3. Chargebacks
The customer asked their bank to return the money. The bank takes it at once, usually with a fee, and the
decision can take months.

| Moment | What to do |
|---|---|
| It opens | Stop the new charges, alert the team, write to the customer, and leave only **see and export,** which is `disputed` in the copy |
| It is open | The team answers in the panel of the provider before the date. Do not refund |
| It is won, or the customer withdraws it | Open the plan again, and start the charges again |
| It is lost | End the subscription. The customer goes to the free plan, or to see, export, and pay |

- **Stop the charges without cancelling,** if the provider allows it: a cancelled subscription cannot
  always be opened again. If it only allows cancelling, a chargeback that is won needs a new subscription, with the
  yes of the customer.
- The provider can still say "active" while the chargeback is open. Save it in the copy as `disputed`, which wins over the
  state of the subscription. It is not `read_only`, because with a chargeback open they cannot pay. See section 3 of
  `provider-messages.md`.
- **The alert has the date to answer.** After it, the money is lost without a review.
- Save what helps to answer: the date they accepted the terms, the notices sent, and the last use. Do not
  collect more data for this, as `compliance` says.
- An "early warning" of fraud is not a chargeback yet. Alert the team, and let a person decide.
- Write to the customer without accusing them. Many do not recognize the name on their bank statement.

No official source defines the access during a chargeback. This is the criterion of KinsuLabs.

## Tests
| Try | Expected |
|---|---|
| Fail a renewal, and look at day 1 and day 14 | Normal access, with notices |
| Look at day 15 | Free plan, or see, export, and pay. Nothing deleted |
| Pay on day 10, and pay on day 20 | The paid plan, both times |
| Three retries that fail | One count of days, and three notices at most |
| Ask for the same refund twice | One refund |
| Ask for the refund of the payment of another company | The same answer as if it did not exist |
| A refund that fails | The team is told, and the screen does not say "returned" |
| Open a chargeback, and then win it | See and export, without paying, and then the paid plan |
| Open a chargeback, and then lose it | See and export, and then the free plan, or see, export, and pay |

Official pages:
- https://docs.stripe.com/billing/revenue-recovery/smart-retries
- https://docs.stripe.com/refunds
- https://docs.stripe.com/disputes/how-disputes-work
- https://polar.sh/docs/features/subscriptions/failed-payments
