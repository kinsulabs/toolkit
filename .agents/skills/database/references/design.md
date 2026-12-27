# Designing tables

## 1. IDs
Each table has one ID: a UUID version 7, in a field called `id`. It is unique without asking the
database, it does not reveal how many records exist, and because it follows the time, the index stays
ordered.

| Database | How to create it |
|---|---|
| PostgreSQL 18 or later | `id uuid PRIMARY KEY DEFAULT uuidv7()` |
| An earlier PostgreSQL, or another database | In the server, with a maintained library that creates version 7. Check it as `terminal` says |

- Check the version first. Supabase may not have PostgreSQL 18 yet.
- Save it with the type `uuid`, not as text, if the database has it.
- **What it reveals:** anyone who sees the ID can know when the record was created. If that date is
  private, use a random UUID (version 4) for that table, and write why.
- **It is not a key.** Knowing an ID never gives access. For a secret link, an invitation, or a token,
  use a random value, never the ID.
- An ID that comes from the accounts service keeps its own format. Do not create a second one.
- A table that only joins two others can use the two IDs together as its key. See section 2.

### Codes such as `PER-001`: do not use them as the ID
If the user asks for it, explain why, and propose the alternative:

| Problem | Example |
|---|---|
| It reveals information | With `CUS-0042`, a competitor knows that you have 42 customers |
| It is easy to guess | After `INV-100`, anyone tries `INV-101` |
| It mixes the ID with the meaning | If a person changes to another type, the code lies, and changing it breaks the relations |
| Two people at the same time can create the same one | Both read that the last one is 41 |

**If they want something easy to remember or say by phone,** add another field next to the ID:

| They need | Field | Example |
|---|---|---|
| A number for the customer | `order_number` | `1042` |
| A readable address of a page | `slug` | `blue-running-shoes` |
| The code of the company for a product | `sku` | `SHOE-BLU-42` |
| A short code to share | `public_code` | `K7M2QX`, random |

- It is unique, inside each company if there are several.
- It is only to show and to search. Relations and permissions always use `id`.
- Numbers for invoices can have legal rules, such as not skipping any. Ask, and see `compliance`.

## 2. A field or another table
| The data | Use | Example |
|---|---|---|
| Has one value for each record | A field | The date of birth of a person |
| Can have several values | Another table that points to the first one | The addresses of a customer |
| Joins many with many | A table in the middle | Students and courses |
| The relation has its own data | A table in the middle, with those fields | The grade of a student in a course |
| Repeats the same text in many records | Another table | The name of the city in each order |
| Has a shape that changes, and nobody searches in it | A JSON field | The original answer of a payment service |

```sql
CREATE TABLE enrollments (
  student_id uuid NOT NULL REFERENCES students (id) ON DELETE CASCADE,
  course_id  uuid NOT NULL REFERENCES courses (id) ON DELETE RESTRICT,
  grade      numeric(4, 2) CHECK (grade BETWEEN 0 AND 10),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, course_id)
);
CREATE INDEX ON enrollments (course_id);
```

- If other tables must point to the relation, or the same pair can repeat, give it its own `id`, and
  keep the rule that avoids duplicates if it applies.
- Signs that a table is missing: fields such as `phone_1` and `phone_2`, a list separated by commas,
  or the same change in many records.
- Do not create a table only in case it is needed. One value today is a field, and it can become a
  table with a migration.
- **Copy a value on purpose when it must not change.** An order keeps the price of that day, even if
  the product costs more later. If the value changes with time, `effective-dates` says how to save its versions.

## 3. Fields
| Data | Type | Not |
|---|---|---|
| Date with time | `timestamptz`, saved in UTC | Text, or a date without time zone |
| A day, such as a birthday | `date` | A date with time |
| A future appointment, at the hour of a place | Three fields, as `references/database.md` of `dates` says | Only the date in UTC, because countries change their clocks |
| Money | `bigint` in the smallest unit, and always its currency, as `money` says | `float` or `real`, because they lose cents, and `integer`, because it is too small |
| Yes or no | `boolean` | `"yes"`, 0 and 1 |
| Files | Only their path. The file goes in the storage of `PROJECT.md` | The file inside the table |

- Every table has `created_at`. Add `updated_at` if its records change.
- **Rules in the database:** `NOT NULL` for what is required, `UNIQUE` for what cannot repeat, `CHECK`
  for ranges, and a foreign key for each relation inside the same database.
- **Choose what happens when the parent is deleted:** `RESTRICT` stops it, and is the safe option.
  `CASCADE` deletes the children, only when they mean nothing alone. `SET NULL` keeps them without
  the relation.
- **Names:** in the language of `PROJECT.md`, in `snake_case`, tables in plural, relations as
  `<table>_id`. In a project with code, follow what it already uses.
- Passwords, card numbers, and keys never go in a table of the application.

## 4. Enums: lists of allowed values
| The list | Use | Example |
|---|---|---|
| Almost never changes, and the code depends on each value | An enum, or text with a `CHECK` | `draft`, `sent`, `paid` |
| Grows, someone edits it, or each value has more data | A table | Categories, countries, plans |
| Roles and permissions | A table, as `access.md` says | Admin, Member |

- In PostgreSQL, an enum can receive new values and change their name, but **you cannot remove or
  reorder them** without creating the type again. If you doubt, use a table, or text with a `CHECK`.
- In PostgreSQL, a new value cannot be used in the same transaction that adds it. Add it in one
  migration, and use it in the next one. If your tool applies several migrations in one transaction,
  publish them apart.
- Save a stable word in lowercase, such as `paid`. Never a number without meaning, and never the text
  that the user sees, because that one is translated.
- Write the list once. The code and the database take it from the same place.
- Two values that can happen together are two fields. An order can be `paid` and `sent`.

## 5. Indexes
An index makes a search faster, but it uses space and makes each save slower. So not everything has
one.

| Field | Index |
|---|---|
| Primary key, and `UNIQUE` | It already has one. Do not repeat it |
| Relation (`<table>_id`) | Usually yes. **PostgreSQL does not create it by itself** |
| The field of the access rules, such as `company_id` or `owner_id` | Yes |
| What people filter or order by often, in a table that will grow | Yes, if a real screen or query does it |
| Few different values, such as `active` | Not alone. Maybe a partial one, with `WHERE` |
| Small tables, or fields that nobody searches | No |

- **Several fields together:** the order matters. First the ones that you compare with `=`, such as
  `company_id`, and then the date or the order. `(company_id, created_at)` already helps to search only
  by `company_id`, so do not add that one too.
- **Partial:** `CREATE UNIQUE INDEX ON customers (company_id, lower(email)) WHERE deleted_at IS NULL;`
  lets someone register again after being deleted.
- **Text inside another text,** such as "contains", needs a special index. Ask before you add it.
- Show the user a table with the field, the search that needs it, and your recommendation. Wait for
  the yes to the plan.
- If a query is slow, look at it with `EXPLAIN` before you add an index. `EXPLAIN ANALYZE` runs the
  query, so do not use it with a change of data.
- Look for indexes that nobody uses when you change a table, and propose removing them.

Official pages:
- https://www.rfc-editor.org/rfc/rfc9562.txt
- https://www.postgresql.org/docs/18/functions-uuid.html
- https://www.postgresql.org/docs/current/ddl-constraints.html
- https://www.postgresql.org/docs/current/datatype-enum.html
