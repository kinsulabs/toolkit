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
- **A correction or a cancellation** writes `replaced_by` in the old version, before adding the new one. The rest of the row
  does not change. With the dates of the two changes, you can answer "which value did we have on February 25?".
- A version can have personal data, such as a salary. Its access is the one of that data, and the audit does not copy the value.

### Two changes that start the same day
The index accepts only one version for each start, so the second change **replaces the first one, also when it is a new value and
not a correction.** In the same transaction, with the lock of section 4, mark the first one and then add the second:
```sql
UPDATE commission_versions SET replaced_by = $4 -- the new change, already saved in commission_changes
WHERE company_id = $1 AND seller_id IS NOT DISTINCT FROM $2 AND valid_from = $3 AND replaced_by IS NULL;

INSERT INTO commission_versions (id, company_id, seller_id, percent, valid_from, change_id)
VALUES ($5, $1, $2, $6, $3, $4);
```
- `replaced_by` does not say that the value was wrong. The `kind` of the change that replaced it says why.
- **Before the yes, the screen says it:** "There is already a change for March 1: 12%, written by Ana on February 20. If you
  continue, 15% replaces it. The sales that are already closed with 12% do not change". Never show the error of the index to the person.
- **In the history,** the first one stays as "replaced", with who did it and when.
- **If the second one is cancelled, the first one does not return alone,** because it is still marked. Say which value would apply that
  day, and ask if the first one must return. If it must, add it again as a new version, in the same transaction.
- If the other person saved it while this one was reading, the check after the yes finds it. Show the preview again.

### A temporary value
Use two versions of the same change: **the temporary one, and another that returns to the normal value.** It needs no other field:

| Version | Starts | Value |
|---|---|---|
| The normal one | January 1 | 10% |
| The temporary one | March 1 | 15% |
| The return | April 1 | 10%, or empty if a seller follows the company again |

- The screen asks for the last day, and shows the three: "15% from March 1 to March 31. From April 1, 10% again".
- **The return has the value that would apply that day without the temporary one.** If 12% was already scheduled for March 20, the return
  is 12%. Tell the person that the scheduled change starts inside those days, and ask which one applies until March 31.
- To cancel it, mark both as replaced. If it had replaced other versions, such as one that started the same day, add them again in the same
  transaction, or the normal value would be lost. They are the ones with the temporary change in `replaced_by`.
- **If the normal value changes while the temporary one is running,** ask from when. A change from March 15 would end on April 1, with
  the return to 10%. To make it the new normal value, it starts on April 1 and replaces the return.

### A setting that can stop existing
Add an end only if there can be days **without any value,** and that is different from zero. `valid_to` is the first day that the
version no longer applies. Add `AND (valid_to IS NULL OR valid_to > $3)` to the two parts of the query of section 2, and forbid the
overlaps. It needs the extension `btree_gist`. In another database, check them in the transaction, with the lock of section 4:
```sql
-- coalesce: an empty seller is never equal to another empty one, so the versions of the company could overlap.
ALTER TABLE commission_versions ADD COLUMN valid_to date, ADD CHECK (valid_to > valid_from), ADD EXCLUDE USING gist (
  company_id WITH =, coalesce(seller_id, company_id) WITH =, daterange(valid_from, valid_to) WITH &&
) WHERE (replaced_by IS NULL);
```
**A version without an end collides with any later one.** So each change does this, in one transaction and in this order:
1. **Close the previous one:** write in its `valid_to` the start of the new one. If both start the same day, mark it as replaced.
2. **Add the new one.** If there is a later version, its `valid_to` is not after the start of that one.
3. **If the new one is temporary, add the return** to the normal value. It starts at the `valid_to` of the temporary one, and ends
   when the previous one ended before step 1, or never if it had no end. Without the return, those days have no value.

```sql
UPDATE commission_versions SET valid_to = '2027-03-01' WHERE id = $1; -- 10%, which had no end
INSERT INTO commission_versions (id, company_id, percent, valid_from, valid_to, change_id) VALUES
  ($2, $4, 15, '2027-03-01', '2027-04-01', $5), -- the temporary one
  ($3, $4, 10, '2027-04-01', NULL, $5);         -- the return to the normal value
```
- Here, `valid_to` also changes in a saved version. Only a change of the setting can write it, and it saves the end that the version had
  before in the audit of `database`.
- To cancel the temporary one, mark it and its return as replaced, and then give the previous one the end that it had.
  If it had replaced other versions, add them again with the same dates.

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
