# Saving versions, records, and adjustments

The example is the commission of a seller. Use the names, the fields, and the closing rule of the project. `database`
owns the permissions, the indexes, and the migrations: every table here also needs its access rules.

## 1. The versions
Save **only the start.** Each version lasts until the next one starts, so two can never overlap, there are no gaps after
the first one, and adding one in the middle does not change the others.

```sql
CREATE TABLE commission_changes (
  id         uuid PRIMARY KEY, -- created once when the preview opens: repeating the request does nothing
  company_id uuid NOT NULL REFERENCES companies (id) ON DELETE RESTRICT,
  kind       text NOT NULL CHECK (kind IN ('new_value', 'correction', 'cancellation')),
  reason     text NOT NULL,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE commission_versions (
  id          uuid PRIMARY KEY,
  company_id  uuid NOT NULL REFERENCES companies (id) ON DELETE RESTRICT,
  seller_id   uuid REFERENCES sellers (id) ON DELETE RESTRICT, -- empty: the value of the company
  percent     numeric(7, 4) CHECK (percent BETWEEN 0 AND 100), -- empty: the seller follows the company again
  valid_from  date NOT NULL,
  change_id   uuid NOT NULL REFERENCES commission_changes (id) ON DELETE RESTRICT,
  replaced_by uuid REFERENCES commission_changes (id) ON DELETE RESTRICT, -- empty while it is valid
  created_at  timestamptz NOT NULL DEFAULT now(),
  CHECK (percent IS NOT NULL OR seller_id IS NOT NULL)
);
CREATE UNIQUE INDEX ON commission_versions (company_id, seller_id, valid_from)
  NULLS NOT DISTINCT WHERE replaced_by IS NULL;
```

- **One table for each setting, or for a group that always changes together.** Do not create one table for all the settings with
  the value as text: the database could not check it.
- Use `date` if the change starts with a day, and `timestamptz` if it starts at a moment. `dates` says whose day it is.
- **A correction or a cancellation** writes `replaced_by` in the old version. It is the only field that changes. Do it
  before adding the new version, or the index rejects it. With the dates
  of the two changes, you can answer "which value did we have on February 25?".
- **If the setting can end,** such as a discount of one month, add `valid_to`, the first day that it no longer applies, and
  forbid overlaps with an exclusion constraint. Add `AND (valid_to IS NULL OR valid_to > $3)` to the two parts of the query
  of section 2. It needs the extension `btree_gist`. In another database, check it in the transaction, with the lock of section 4:

  ```sql
  -- coalesce: an empty seller is never equal to another empty one, so the versions of the company could overlap.
  ALTER TABLE commission_versions ADD CHECK (valid_to > valid_from), ADD EXCLUDE USING gist (
    company_id WITH =, coalesce(seller_id, company_id) WITH =, daterange(valid_from, valid_to) WITH &&
  ) WHERE (replaced_by IS NULL);
  ```

- A version can have personal data, such as a salary. Its access is the one of that data, and the audit does not copy the value.

## 2. Finding the version
The value of the seller wins. If it does not exist, or it is empty, use the one of the company:
```sql
SELECT id, percent
FROM (
  (SELECT id, percent, 1 AS place FROM commission_versions
   WHERE company_id = $1 AND seller_id = $2 AND valid_from <= $3 AND replaced_by IS NULL
   ORDER BY valid_from DESC LIMIT 1)
  UNION ALL
  (SELECT id, percent, 2 AS place FROM commission_versions
   WHERE company_id = $1 AND seller_id IS NULL AND valid_from <= $3 AND replaced_by IS NULL
   ORDER BY valid_from DESC LIMIT 1)
) AS found
WHERE percent IS NOT NULL
ORDER BY place
LIMIT 1;
```
`$3` is the deciding date of the record, never today. Without a result, stop with an error.

## 3. The records
```sql
CREATE TABLE sales (
  id                    uuid PRIMARY KEY,
  company_id            uuid NOT NULL REFERENCES companies (id) ON DELETE RESTRICT,
  seller_id             uuid NOT NULL REFERENCES sellers (id) ON DELETE RESTRICT,
  sold_date             date NOT NULL, -- the deciding date
  total_amount          bigint NOT NULL,
  currency              char(3) NOT NULL,
  commission_version_id uuid REFERENCES commission_versions (id) ON DELETE RESTRICT,
  commission_percent    numeric(7, 4),
  commission_amount     bigint,
  closed_at             timestamptz,
  created_at            timestamptz NOT NULL DEFAULT now(),
  CHECK (closed_at IS NULL OR (commission_version_id IS NOT NULL AND commission_percent IS NOT NULL
                               AND commission_amount IS NOT NULL))
);

CREATE FUNCTION keep_closed_sale() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF OLD.closed_at IS NOT NULL THEN
    RAISE EXCEPTION 'The sale % is closed', OLD.id;
  END IF;
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER keep_closed_sale BEFORE UPDATE OR DELETE ON sales
  FOR EACH ROW EXECUTE FUNCTION keep_closed_sale();
```
- An open record can show a calculated result. **It becomes final when it closes:** the same transaction finds the version,
  saves the value and the result, and writes `closed_at`.
- If some fields must stay editable, such as a private note, reject only the changes of the others. Deleting the personal data
  of someone, as `database` says, must also work in a closed record.
- If the product lets someone reopen a record, that path checks its permission, and saves the previous result first.

## 4. Closing and changing at the same time
A sale could close with 10% while another person confirms 12%, and nobody would see it. Lock the row of the company **in its own
query, before reading the versions or the records:**

| Who | Lock |
|---|---|
| Closing a record | `SELECT 1 FROM companies WHERE id = $1 FOR SHARE` |
| Changing the setting | `SELECT 1 FROM companies WHERE id = $1 FOR NO KEY UPDATE` |

- Many records can close together, and a change waits for them.
- Use the isolation `READ COMMITTED`, the normal one of PostgreSQL. With a stricter one, the query after the lock can read old data.
- If the transaction that closes also changes the row of the company, or creates something that has a limit of `payments`, use
  `FOR NO KEY UPDATE` from the start. Two transactions with `FOR SHARE` that then ask for that lock would block each other.

## 5. The adjustments
```sql
CREATE TABLE commission_adjustments (
  id           uuid PRIMARY KEY,
  sale_id      uuid NOT NULL REFERENCES sales (id) ON DELETE RESTRICT,
  change_id    uuid NOT NULL REFERENCES commission_changes (id) ON DELETE RESTRICT,
  version_id   uuid NOT NULL REFERENCES commission_versions (id) ON DELETE RESTRICT,
  amount       bigint NOT NULL CHECK (amount <> 0), -- the difference, positive or negative
  currency     char(3) NOT NULL,
  confirmed_by uuid NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (sale_id, change_id)
);
```
- **Difference = correct result − (original result + its earlier adjustments).** Without the earlier ones, a second change would
  pay the first difference twice.
- `UNIQUE (sale_id, change_id)` stops the same adjustment from being created twice.
- The adjustment enters the next open period or document, and the person sees it apart, with its reason. Never hide it inside another amount.
- **A negative one means that someone must give something back.** Do not collect or deduct it automatically. The user decides, and
  the law can limit it.
- If the result is not an amount, such as a grade or a state, save the old and the new result instead of the difference.

## 6. A project that already has data
1. **Do not invent the past.** Create the first version with the value of today, and ask the user from when it is true.
2. Fill the closed records from their own documents, such as the issued invoice. Never calculate them with the value of today.
3. If a value cannot be known, leave it empty, and mark the record as "before the versions". The rule of the closed records
   must accept that mark.
4. It changes data, so follow "Changing or deleting data" of `database`.

Official pages:
- https://www.postgresql.org/docs/current/ddl-constraints.html
- https://www.postgresql.org/docs/current/explicit-locking.html
- https://www.postgresql.org/docs/current/ddl-temporal-tables.html
- https://martinfowler.com/eaaDev/TemporalProperty.html
- https://www.martinfowler.com/articles/bitemporal-history.html
- https://www.martinfowler.com/eaaDev/DifferenceAdjustment.html
