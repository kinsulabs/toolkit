# Recalculating records

Read this when a change affects saved records, and always when they are many.

## Order
1. **Preview.** The backend counts the open and the closed records from the date, and calculates the old and the new total.
   It saves nothing.
2. **The person confirms.** The request carries the ID of the change, the date, the value, the choice about the closed records,
   and the numbers that they saw.
3. **In one transaction:** check the permission, take the lock of section 4 of `database.md`, and then read the versions and
   calculate the numbers again. If something is different, stop and show it. If all is the same, save the change, its versions, the
   open records, and the adjustments that were approved.
4. **After saving it,** tell the people or services that need it. Never call them inside the transaction.

If the same ID of the change arrives again, answer with the first result.

## When they are many
If it takes longer than a person waits in a screen, save the change and the version first, and recalculate in a job:

- **In small groups,** each one in its own transaction, by ID. Mark what is ready, so it continues after a failure
  without repeating.
- **Only open records:** the condition goes in the same update, `WHERE id = ANY($1) AND closed_at IS NULL`. One could close in the middle.
- **Show that it is running,** how many are missing, and which ones failed. While a record waits, the screen does not show its old
  result as the final one.
- **Closing is always safe,** because it finds the version again and does not trust the saved result.
- If another change arrives, the job calculates with the version of the moment, not with the one that started it.
- The adjustments wait for a person, also when they are many. They can approve them together, after seeing the total and the list.

## What else has the old result
Look for it before the plan: totals saved in another table, a cache, a search index, a file that was already created, an email, a report,
or another service. For each one, write in the plan if it is updated, created again, or stays as it was.

- A total of closed records does not change. The adjustment appears in the period where it was created.
- A report can answer two different questions: "what did we pay in March?" and "what should March have been?". Ask which one they
  want, and write it in its title.

## Stop and ask
- The change would alter a closed record, and nobody approved a path for it.
- The adjustment needs money back from someone.
- The records were sent to an authority, a bank, or a customer.
- The preview shows a number that nobody expected, such as all the records of the company.

Sources:
- https://martinfowler.com/eaaDev/RetroactiveEvent.html
- https://www.martinfowler.com/eaaDev/ReplacementAdjustment.html
- https://docs.oracle.com/en/cloud/saas/human-resources/faaas/overview-of-retroactive-pay.html
- https://docs.stripe.com/invoicing/invoice-edits
