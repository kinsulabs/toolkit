# Talking with the provider: keys, messages, daily check, and seal

The provider knows who paid. This file is about asking it for things without repeating them, hearing its
answers, and saving a copy that nobody can change by hand.

## 1. Asking for a charge or a refund, without repeating it
A request can fail after the money moved. If the product tries again without a key, the customer pays twice.

1. **Save the attempt first,** in `payment_attempts`, with the exact data that will be sent. Then `COMMIT`.
2. Call the provider, outside the transaction, and send the `id` as the **idempotency key.**
3. Save the ID that the provider gave to the page or the payment, and the answer: `succeeded`, `failed`, or `unknown`
   if there was no answer. While the payment page is open, it stays `pending`, also if a card was rejected
   there.

| Case | Key |
|---|---|
| No answer, a network error, or an error of the provider (5xx) | **The same key, with the same data** |
| The person pressed the button twice | The same attempt: return the one that is open |
| The card was rejected, and they try with another one | A new attempt, with a new key |
| Another plan or another amount | Close the open one first, as below. Then, a new attempt with a new key |
| `unknown` for more than one day | Ask the provider what happened, before anything else. It can forget the key |

**One open charge for each company, and one open refund for each payment,** with a rule of the database. Hiding the
button is not enough. A refund never blocks a purchase:

```sql
CREATE TABLE payment_attempts (
  id uuid PRIMARY KEY,
  company_id uuid NOT NULL REFERENCES companies (id),
  action text NOT NULL CHECK (action IN ('charge', 'refund')),
  payment_id text, -- In a refund, the payment that is returned.
  request jsonb NOT NULL,
  provider_id text,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'unknown', 'succeeded', 'failed', 'canceled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (action <> 'refund' OR payment_id IS NOT NULL)
);

CREATE UNIQUE INDEX one_open_charge ON payment_attempts (company_id)
  WHERE action = 'charge' AND status IN ('pending', 'unknown');
CREATE UNIQUE INDEX one_open_refund ON payment_attempts (payment_id)
  WHERE action = 'refund' AND status IN ('pending', 'unknown');
```

Everything that takes money is a `charge`: a first purchase, a trial with a card, moving up, or a renewal that the product
creates.

**If they leave the payment page, and come back:**
- The same plan and the same amount, with the page still open: send them to the same page.
- Another plan or another amount: the first page can still be paid in another window. In this order:
  1. If the attempt is `unknown`, or has no `provider_id`, repeat the request with the same key, to know what to close.
  2. **Close the previous payment in the provider.** `providers.md` says how.
  3. **Ask the provider, and confirm that it was not paid** and is not being processed.
  4. Mark that attempt as `canceled`, and create the new one, in one operation:

     ```sql
     WITH closed AS (
       UPDATE payment_attempts SET status = 'canceled', updated_at = now()
       WHERE id = $1 AND company_id = $2 AND action = 'charge' AND status IN ('pending', 'unknown')
       RETURNING company_id
     )
     INSERT INTO payment_attempts (id, company_id, action, request)
     SELECT $3, company_id, 'charge', $4 FROM closed
     RETURNING id;
     -- No row, or an error of one_open_charge, means that another window was first. Read the open attempt again.
     ```

- **If it was paid,** mark it as `succeeded`, save the copy, and do not create another one. The other plan is now a change
  of plan, with its own yes.
- **If the provider does not close it, or does not answer,** do not create another one. Say "Your previous payment is still
  open", with the button to continue it, and until when.
- Create each page with a short end date, if the provider allows it. The daily check asks about the attempts that are still
  open, and marks as `canceled` the ones whose page ended without a payment.
- If a payment arrives for a `canceled` attempt, do not ignore it. Alert the team, and a person decides: give that plan, or
  return the money.

**In all of them:**
- Wait longer between each retry, and stop after 5. Never retry in a loop.
- Never put an email, a name, or a card in the key.
- Send the `company_id` in the metadata of the customer and of the subscription. Section 4 needs it.
- If the provider does not accept keys, search by your own reference before each retry.

## 2. Receiving the messages (webhooks)
**In the endpoint,** and nothing else:
1. Read the body **as it arrived,** without converting it.
2. Check the signature with the library of the provider. If it fails, answer 400, and do not save it.
3. Save the ID of the message, with a unique rule, and the pending work, in one transaction.
4. Answer 200 at once.

```sql
CREATE TABLE provider_events (
  provider text NOT NULL,
  event_id text NOT NULL,
  type text NOT NULL,
  object_id text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'done', 'failed')),
  attempts integer NOT NULL DEFAULT 0,
  received_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (provider, event_id)
);

INSERT INTO provider_events (provider, event_id, type, object_id)
VALUES ($1, $2, $3, $4)
ON CONFLICT DO NOTHING RETURNING event_id;
-- No row means that it was already received. Answer 200, and do nothing.
```

**After answering,** in a background job:
1. Take a `pending` message. Use its ID only to know **which subscription** to look at.
2. **Ask the provider how that subscription is now, and if there is an open chargeback.** Do not use the state that came in
   the message: they can arrive twice, late, and in another order.
3. Save the copy of section 3, and mark the message as `done`.
4. If it fails, leave it `pending`, and try later. After 5 times, mark it `failed`, and alert the team.

- **One function asks the provider,** and three places use it: these messages, the daily check, and a broken seal. It always
  asks for the subscription and for the open chargebacks. Without them, any message of a subscription that says "active"
  would open the access in the middle of a chargeback. If one of the two does not answer, do not change the copy.
- A message about a chargeback has the ID of a payment. Look for its customer and its subscription in the provider.
- Work on the messages of one company **one at a time.** Two together can save the older answer last.
- Saving the ID does not mean that the work is done. That is why each message has a `status`.
- Do not count this endpoint in the limits by IP address of `security`: the provider sends many together.
- Receive only the types that the product uses. Ignore the others with a 200.
- **The page after paying** only says "We are confirming your payment", and asks the backend until the copy
  changes. After one minute, it says that an email will arrive. It never gives access.
- The first saved message proves the endpoint. If none arrives in test mode, look at the panel of the provider.

## 3. The copy that decides the access
The product cannot ask the provider in each request, so it reads one row for each company, in `company_subscriptions`:

| Field | What it is |
|---|---|
| `company_id` | One row for each company |
| `subscription_id` | The ID in the provider |
| `plan` | The name in the file of plans |
| `status` | What the provider says |
| `access` | `full`, `free`, `read_only`, or `disputed`. The backend uses only this |
| `limits` | The modules and numbers of that plan, copied from the file of plans |
| `valid_until` | Until when the copy can be trusted |
| `key_id`, `seal` | Section 4 |

How to choose `access`, from the first row that applies:

| What the provider says | `access` |
|---|---|
| A chargeback is open | `disputed` |
| Trial, or active | `full` |
| A renewal failed less than 14 days ago | `full` |
| A renewal failed before that, unpaid, ended, or paused | `free`, or `read_only` without a free plan |
| The first payment is not complete | What they had before |
| Something else, or it does not answer | Do not change the copy. Alert the team |

What each one allows:

| `access` | See and export | Create and edit | Pay |
|---|---|---|---|
| `full` | Yes | What the plan includes | Yes |
| `free` | Yes | What the free plan includes | Yes |
| `read_only`, without a payment | Yes | No | Yes |
| `disputed`, with an open chargeback | Yes | No | **No,** until it is solved |
| Any other value | Yes | No | No |

- Closing the account works with all of them.
- The seal covers `access`, so nobody can change `disputed` to `read_only` by hand to pay again.
- A company that never paid needs a row only if there is a free plan, because the database reads its limits there. That row
  gives nothing paid, so the process signs it, and the daily check renews it, without asking the provider.
- If the project has `company_modules`, write it in the same transaction as the copy, as `database` says.
- Some payment methods confirm days later. "Active" can arrive before the money: follow `providers.md`.

**`valid_until`** is 3 days from now. If the access changes before, such as the end of the 14 days, or the end
of a cancelled period, use that date. When it arrives, the product asks the provider again.

**The daily check** corrects the messages that never arrived:
1. For each company with a `subscription_id`, also if it ended, use the function of section 2, and save the copy again.
2. Look in the provider for active subscriptions without a row, or two for the same company. Alert the team.
3. Alert if there was a difference, if the seal was broken, or if the check did not finish. With 3 days of
   validity, the team has time to correct it before a customer loses access.

## 4. The seal
The access closes if someone changes the copy by hand, even a person of the team with the password of the
database. **Only the process that asks the provider can sign. The rest of the product can only check.**

```js
import { sign, verify } from 'node:crypto';

const sortKeys = (value) =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortKeys(value[key])]))
    : value;

// Every field that decides the access. PostgreSQL can return the keys of a JSON in another order.
const sealedText = (copy) =>
  Buffer.from(
    JSON.stringify([
      copy.key_id,
      copy.company_id,
      copy.subscription_id,
      copy.plan,
      copy.status,
      copy.access,
      sortKeys(copy.limits),
      new Date(copy.valid_until).toISOString(),
    ]),
  );

// Only in the process that asks the provider.
export const createSeal = (copy, privateKey) =>
  sign(null, sealedText(copy), privateKey).toString('base64');

// In the rest of the product. A missing row, field, or key is a no.
export function isTrusted(copy, companyId, publicKeys, now = new Date()) {
  try {
    return (
      copy.company_id === companyId &&
      verify(null, sealedText(copy), publicKeys[copy.key_id], Buffer.from(copy.seal, 'base64')) &&
      new Date(copy.valid_until) > now
    );
  } catch {
    return false;
  }
}

// What the company can do now. A copy that is not trusted can close the access, but never open it.
// withoutPayment is 'free', or 'read_only' if there is no free plan.
export function accessNow(copy, trusted, withoutPayment) {
  if (trusted) return copy.access;
  return copy?.access === 'disputed' ? 'disputed' : withoutPayment;
}
```

**The process that signs believes only the provider and the code,** never the database:
- **The company comes from the metadata of the subscription in the provider.** If it is not the company of the
  row, do not sign, and alert. Without this, someone could write the ID of a subscription that another company pays.
- **The limits come from the file of plans in the code,** not from a table. Without this, someone could change
  the table and receive a good seal.

**If the seal is broken or expired:**
1. Close the paid access at once, with `accessNow`: `free`, or `read_only` without a free plan. A copy that says `disputed`
   stays in `disputed`. If not, a chargeback would open the free plan or the payment only because the copy expired.
2. Ask the provider in that moment, with the function of section 2, and save the copy again. If the customer paid, it opens by itself.
3. If it was broken, and not only expired, alert the team, and write it in the audit. Never delete the evidence.
4. If the provider does not answer, try again every few minutes. Show "We are checking your plan".

**The keys** (Ed25519):
- The user creates them in their own terminal, and saves them, as `secrets` says. You never see them. This command writes
  the private one in the first line, and the public one in the second. Its result has one line for each, so it fits in `.env`:

  ```
  node -e "const k = require('node:crypto').generateKeyPairSync('ed25519'); console.log(k.privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64')); console.log(k.publicKey.export({ type: 'spki', format: 'der' }).toString('base64'))"
  ```

- Read them with `createPrivateKey({ key: Buffer.from(value, 'base64'), format: 'der', type: 'pkcs8' })`, and
  `createPublicKey` with `type: 'spki'`.
- `BILLING_SEAL_PRIVATE_KEY` is only in the process that signs. `BILLING_SEAL_PUBLIC_KEY` can be in all of them.
- **Never save the private key in the database,** or where the person who manages the database can read it.
- To change the keys, add the new public one with another `key_id`, sign everything again, and then remove the
  old one.
- If the product is one single application, the same server signs and checks. It still protects from someone who
  only has the database. Separate the process when the team grows.

**What it does not protect.** Tell the user in the plan:
- A copy of an old row of the same company works until its `valid_until`, or until the next check.
- Someone with the private key, with permission to publish code, or with the panel of the provider can still give
  a paid plan. Give those permissions to few people, and not to the person who manages the database.

## Tests
| Try | Expected |
|---|---|
| The same attempt 20 times together | One charge |
| Cut the connection after the charge, and retry | The same charge |
| Leave the payment page, and choose another plan | The first page cannot be paid. One open attempt |
| The same in 20 windows together | One open attempt |
| Pay the first page, and then choose another plan | No second charge. The first plan opens |
| Buy with a refund in process, and ask twice for that refund | The purchase works. One refund |
| The same message 20 times | One row, and one change |
| "Cancelled" arrives before "active", with the subscription cancelled | Cancelled |
| A message with a false signature, or with the body changed | 400, and nothing saved |
| The job fails in the middle | The message is worked on again |
| Open the page after paying by hand | No access |
| Change by hand the plan, a limit, the access, or the date in the database | Paid access closed, and an alert |
| With an open chargeback: a message of the subscription, the daily check, and an expired copy | `disputed` in the three |
| Change `disputed` to `read_only` by hand | Not trusted, and the provider is asked |
| Pay with `read_only`, and with `disputed` | Allowed, and rejected by the server |
| Copy the row of another company | Closed |
| Write the subscription ID of another company, and run the daily check | It is not signed, and there is an alert |
| Turn off the messages, change the plan in the provider, and run the check | The copy is correct |

Official pages:
- https://docs.stripe.com/api/idempotent_requests and https://brandur.org/idempotency-keys
- https://docs.stripe.com/events/manage-webhook-endpoints and https://docs.stripe.com/events/how-events-work
- https://polar.sh/docs/integrate/webhooks/delivery
- https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html
- https://www.enterprisedb.com/blog/security-cryptographically-authenticated-rows-postgresql
- https://nodejs.org/api/crypto.html
