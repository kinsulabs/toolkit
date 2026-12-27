# Limits of each plan

A limit of the plan is what the customer bought, such as 5 projects. The limits against attacks, such as
attempts per minute, are in `security`.

## 1. What each layer does
| Layer | What it does | What it never does |
|---|---|---|
| **File of plans,** in the code | Says once what each plan includes | Repeat a number in another place |
| **Frontend** | Shows what the backend sent: use, limit, and what is allowed | Count, compare, or decide |
| **Backend** | Checks the seal, the access, the permission, and the limit. Calculates what the frontend shows | Trust a number that came from the browser |
| **Database** | Blocks the last one, when several people create at the same time | Decide which plan the customer has |

Hiding a button is a help, not a limit: anyone can call the server without the page.

## 2. The file of plans
```js
export const plans = {
  free: { modules: ['projects'], projects: 3, members: 1, reportsPerMonth: 10 },
  pro: { modules: ['projects', 'invoices'], projects: 50, members: 10, reportsPerMonth: null },
};

// The only place that reads a limit. Missing, or not a whole number, is 0. Only a written null is "without limit".
export const limitOf = (limits, name) => {
  const limit = limits?.[name];
  return limit === null || (Number.isInteger(limit) && limit >= 0) ? limit : 0;
};
```

- `null` is "without limit". **A limit that is missing is 0,** not "without limit".
- **Never read a limit without `limitOf`,** in a comparison, a query, or what the frontend receives. A library of the
  database sends `undefined` as `NULL`, and `used >= undefined` is false, so a missing limit would allow everything.
- The process that signs the copy also passes each number through it: JSON changes `NaN` and `Infinity` into `null`.
- It is in the code, so each change has a review and a history. The provider keeps the prices, and this file
  has the ID of each price by environment.
- The code asks for the limit, such as `projects`. It never asks "is it the Pro plan?", so a new plan does not
  change the code.
- The signed copy of `provider-messages.md` carries the limits of the company. When this file changes, publish
  it, and run the daily check to sign again.
- **Lowering a limit of customers who already pay** is like raising the price: one month of notice, and from the
  next renewal.

## 3. The backend
**To answer "can this company create one more?":**
1. Permission of the person, as `database` says.
2. Is the copy trusted? If not, follow "If the seal is broken or expired" in `provider-messages.md`, and use the modules
   and limits of the free plan from the file, not the ones of the copy.
3. `access`: only `full` and `free` can create. With `read_only`, `disputed`, or any other value, the answer is no.
4. The module: is it in the plan?
5. The use against `limitOf(limits, 'projects')`.

One place in the code does it, and every action uses it. If the answer is no, return `403` with a code that the
frontend can translate, such as `plan_limit`, `plan_module`, `read_only`, or `disputed`.

**What it sends to the frontend,** ready to show:

```json
{
  "plan": "pro",
  "access": "full",
  "canPay": true,
  "notice": null,
  "projects": { "used": 50, "limit": 50, "over": 0, "canCreate": false, "reason": "plan_limit" }
}
```

- `access` can be `full`, `free`, `read_only`, or `disputed`. Section 3 of `provider-messages.md` says what each one allows.
- `canPay` is false with `disputed`. Then the screen says "Your bank is reviewing a payment", without a button to pay.
  The server also rejects the payment, because hiding the button is not enough.

If the access is saved in a cache, delete it when the copy changes, and keep it one minute at most.

## 4. The database
**Counting before creating is not enough.** Two people read "4 of 5" at the same time, and both create. In a
test of KinsuLabs with a limit of 5 and 20 requests together, 14 entered. Locking the row of the company first,
exactly 5 entered.

**Things that stay,** such as projects or members:

```sql
CREATE FUNCTION private.check_project_limit() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  allowed jsonb;
BEGIN
  -- Here the count would use an old photo of the data, and pass the limit.
  IF current_setting('transaction_isolation') = 'repeatable read' THEN
    RAISE EXCEPTION 'plan_limit_isolation' USING ERRCODE = '0A000', HINT = 'Use READ COMMITTED.';
  END IF;

  -- One at a time for each company. The others wait here.
  PERFORM 1 FROM public.companies WHERE id = NEW.company_id FOR NO KEY UPDATE;

  SELECT limits -> 'projects' INTO allowed
  FROM public.company_subscriptions WHERE company_id = NEW.company_id;

  IF allowed = 'null'::jsonb THEN
    RETURN NEW; -- Without limit.
  END IF;

  IF (SELECT count(*) FROM public.projects
      WHERE company_id = NEW.company_id AND deleted_at IS NULL AND id <> NEW.id)
     >= coalesce(allowed::integer, 0) THEN
    RAISE EXCEPTION 'plan_limit' USING ERRCODE = 'P0001', DETAIL = 'projects';
  END IF;

  RETURN NEW;
END $$;

CREATE TRIGGER project_limit_on_create BEFORE INSERT ON projects
  FOR EACH ROW EXECUTE FUNCTION private.check_project_limit();

-- Recovering a deleted one, or moving it to another company, also uses one place.
CREATE TRIGGER project_limit_on_return BEFORE UPDATE OF deleted_at, company_id ON projects
  FOR EACH ROW
  WHEN (NEW.deleted_at IS NULL
    AND (OLD.deleted_at IS NOT NULL OR OLD.company_id <> NEW.company_id))
  EXECUTE FUNCTION private.check_project_limit();
```

- **Use `READ COMMITTED`,** the default of PostgreSQL: after waiting for the lock, the count sees what the others saved. With
  `REPEATABLE READ`, it uses the photo from the start of the transaction. In a test of KinsuLabs with two connections and a
  limit of 5, it let 6 enter, so the function rejects it. `SERIALIZABLE` stops the second one with the error `40001`: repeat
  that whole transaction.
- `FOR NO KEY UPDATE` makes only the other creations wait. `FOR UPDATE` also stops the work on any table that points
  to the company, and two people can block each other.
- `SECURITY DEFINER` is needed with row security: without it, a person whose scope is `own` counts only their own
  projects, and the limit fails. The owner of the function is the owner of the tables, as `database` says.
- **A company without a paid plan** needs a limit too. With a free plan, write its row in `company_subscriptions` when
  the company is created, with the same process that signs. Without a row, the limit is 0.
- The application cannot write in `company_subscriptions`. Only the user of the process that signs can.
- An expired copy is closed by the backend. The database does not check the seal.

**Things that are spent,** such as reports of a month. Add one in a single operation, never read and then save:

```sql
-- $4 is limitOf(limits, 'reportsPerMonth'), never the value of the plan. NULL is "without limit".
INSERT INTO plan_usage AS u (company_id, resource, period_start, used)
SELECT $1, $2, $3, 1 WHERE $4::integer IS NULL OR $4::integer > 0
ON CONFLICT (company_id, resource, period_start)
DO UPDATE SET used = u.used + 1 WHERE $4::integer IS NULL OR u.used < $4::integer
RETURNING used;
-- No row means that the limit was reached.
```

- Do it in the same transaction as the work. If the work fails, the `ROLLBACK` returns the use. If the work is in
  another service, such as an AI model, add it before calling, and return it if the call fails.
- With `REPEATABLE READ` or `SERIALIZABLE`, two together give the error `40001`. It does not pass the limit: repeat the whole
  transaction.
- `period_start` is a `date`, the first day of the period. A limit of the company starts again in the time zone of the
  company, as `dates` says.

**Things that are added,** such as the size of the files: lock the company in the same way, with
`READ COMMITTED`, and add the size. The limit has the same rule: missing is 0.

**Without PostgreSQL,** the rule is the same: one operation that checks and saves together, or a lock for each
company. If the database has neither, tell the user. Check its isolation level too: MySQL uses `REPEATABLE READ` by default.

## 5. When the customer is over the limit
It happens when they move down. Nothing is deleted.

| Action | Over the limit |
|---|---|
| See, search, and export | Yes |
| Edit what exists | Yes |
| Delete | Yes. It is how they go back under the limit |
| Create, recover from the bin, duplicate, or import | No, until they are under the limit |
| Things that run by themselves, such as an automation | They stop, starting with the newest. Say which ones |

The triggers of section 4 already do this: they do not look at the edits.

**Members** are different, because each one can enter:
1. Before the date, the owner chooses who stays.
2. If they did not choose, the **newest** are suspended. The owner of the company never is.
3. A suspended member cannot enter that company, and sees why. Their account, their data, and their other companies
   do not change.
4. If the plan goes up, or a place is free, the owner opens them again. If the plan has space for all, they return
   by themselves.

- Save it in `members`, such as `suspended_at` with the reason `plan`. A person that the owner suspended for another
  reason does not return with the plan.
- **Add that condition to the function that answers the permissions,** `private.scope_of` in `database`, and end their
  sessions in that company. A mark that nobody reads does not suspend anyone.
- An invitation that is pending counts as a member, or the limit is passed when they accept.

**On the screen:** "You have 12 projects, and your plan includes 5. You can use them all, but to create a new one you
need to delete 8 or move up". The numbers come from the backend. Warn at 80%, before it blocks.

## Tests
| Try | Expected |
|---|---|
| 20 requests together with a limit of 5 | 5 |
| The same, with members whose scope is `own` | 5 in total, not 5 for each person |
| Call the server directly, without the page | Rejected |
| With 12 of 5: see, edit, export, and delete | All work |
| With 12 of 5: create, recover, duplicate, and import | All rejected |
| Things that stay: a limit that is missing, `0`, and `null` | Rejected, rejected, and allowed |
| Things that are spent: a limit that is missing, `undefined`, `NaN`, `0`, and `null` | Only `null` is allowed |
| Two connections with `REPEATABLE READ`, 4 of 5, and both create | Never 6 |
| Move down with more members than the limit | The newest cannot enter, and the owner can |
| 20 reports together with a limit of 10 | 10 |
| The first report of the next month | Allowed |

Official pages:
- https://www.postgresql.org/docs/18/explicit-locking.html
- https://www.postgresql.org/docs/current/transaction-iso.html
- https://www.cybertec-postgresql.com/en/?p=34151
- https://docs.stripe.com/billing/entitlements
- https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
