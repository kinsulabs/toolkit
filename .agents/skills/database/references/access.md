# Who can do what

Signing in says who the person is. This file is about what they can do. The accounts can live in
another database, but **companies, members, roles, modules, and permissions live in the database of
the application**, because its rules need to read them.

## 1. The four questions
Each action passes these questions, in order. If one fails, the answer is no.

| | Question | Where the answer is |
|---|---|---|
| 1. Company | Does the person belong to this company? | `members` |
| 2. Module | Does the company have this module on? | `company_modules` |
| 3. Permission | Can their role do this action? | `role_permissions` |
| 4. Reach | Is this record inside what they can touch? | `scope`, and the owner of the record |

- Without several companies, skip question 1, and turn the modules on for the whole product.
- Without roles, everyone has the same permissions, but question 4 always applies: **a person reaches
  only their own data, unless a rule of the business says something else.**
- Use only what the project needs. Do not create modules or roles that nobody asked for.

## 2. The tables
| Table | Fields | Example |
|---|---|---|
| `companies` | `id`, `name` | Acme |
| `roles` | `id`, `name` | Owner, Admin, Member |
| `role_permissions` | `role_id`, `permission`, `scope` | Member, `invoices.read`, `own` |
| `members` | `company_id`, `user_id`, `role_id` | John Doe is Admin in Acme |
| `company_modules` | `company_id`, `module`, `enabled` | Acme has `invoices` |

- **The role is in `members`, not in the user.** The same person can be Admin in one company and Member
  in another.
- **A permission is a module and an action,** such as `invoices.delete`. The code asks for the
  permission, never for the name of the role, so a new role does not change the code.
- **The scope** says how far it goes: `own`, `team` only if there are teams, or `company`.
- **A module that is on is not a permission.** The module says what the company has, such as a paid
  plan. The permission says what the person can do inside it.
- **If a module depends on a paid plan,** `company_modules` is only the barrier of the database. The process that hears the
  payment provider writes it together with the signed copy of `payments`, and the application cannot change it. For question
  2, the server also checks that signed copy, because someone could change this table by hand.
- **Roles created by each company:** only if the user asks. Add `company_id` to `roles`.
- **Platform admin,** for the people who run the product, is a separate table. Entering the data of a
  company is always recorded in the audit.
- Nobody can give a permission that they do not have, or change their own role. A company always has
  at least one Owner.
- If access depends on relations with several levels, such as folders shared inside other folders,
  roles are not enough. Tell the user, and look for a tool made for that before you build it.

## 3. The server, always
- One place in the code answers the four questions, and every action uses it. Do not repeat the check
  in each page.
- The person comes from the session, never from a value that the browser sends. The company that the
  browser asks for is only a request: check it in `members`.
- Search with the owner or the company in the query (`WHERE id = ... AND company_id = ...`), not only
  by `id`. If it is not theirs, answer the same as if it did not exist.
- Hiding a button is not enough.

## 4. The second barrier: row security in PostgreSQL
Row security (RLS) makes the database itself reject the rows, in case the code forgets one filter.

**Use three users of the database:**

| User | For | Row security |
|---|---|---|
| The owner, such as `app_owner` | Only the migrations | It skips it |
| The application, such as `app_user` | The server | **It obeys it.** It is not the owner, a superuser, and does not have `BYPASSRLS` |
| The accounts, such as `auth_app` | Only the database of the accounts | It cannot enter the application |

If the server connects as the owner, the rules do nothing, and no error warns you.

Create these users once in each server, with the administrator user of the database, and not in a
migration. A small script of the project can read their passwords from `.env`, as `secrets` says. In a
temporary database, the password is `temporary`.

**The rules:**

```sql
CREATE SCHEMA private;
GRANT USAGE ON SCHEMA private TO app_user;

CREATE FUNCTION private.user_id() RETURNS uuid LANGUAGE sql STABLE AS
$$ SELECT nullif(current_setting('app.user_id', true), '')::uuid $$;

CREATE FUNCTION private.company_id() RETURNS uuid LANGUAGE sql STABLE AS
$$ SELECT nullif(current_setting('app.company_id', true), '')::uuid $$;

-- Questions 1, 2 and 3. Returns the scope, or nothing if the answer is no.
CREATE FUNCTION private.scope_of(requested text) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT rp.scope
  FROM public.members m
  JOIN public.role_permissions rp ON rp.role_id = m.role_id
  JOIN public.company_modules cm ON cm.company_id = m.company_id
   AND cm.module = split_part(requested, '.', 1) AND cm.enabled
  WHERE m.company_id = private.company_id()
    AND m.user_id = private.user_id()
    AND rp.permission = requested
$$;

ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT ON invoices TO app_user;

-- Question 4.
CREATE POLICY invoices_read ON invoices FOR SELECT TO app_user USING (
  company_id = (SELECT private.company_id())
  AND CASE (SELECT private.scope_of('invoices.read'))
    WHEN 'company' THEN true
    WHEN 'own' THEN owner_id = (SELECT private.user_id())
    ELSE false
  END
);

CREATE POLICY invoices_create ON invoices FOR INSERT TO app_user WITH CHECK (
  company_id = (SELECT private.company_id())
  AND owner_id = (SELECT private.user_id())
  AND (SELECT private.scope_of('invoices.create')) IS NOT NULL
);
```

**In the server,** each request says who it is, inside the same transaction as its queries:

```sql
BEGIN;
SELECT set_config('app.user_id', $1, true), set_config('app.company_id', $2, true);
-- the queries of the request
COMMIT;
```

- **The `true` is required.** It deletes the value when the transaction ends. Without it, the next person
  who receives that connection can see the data of the previous one.
- `nullif` is also needed: after a transaction the value stays empty, and an empty text is not a `uuid`.
- Turn on row security in **every** table of the application, also in `members` and `roles`. With row
  security on and no rule, nobody sees anything, which is the correct start.
- Write one rule for each action: read, create, change, and delete. For a change, use `USING` for the
  row before and `WITH CHECK` for the row after, so nobody can pass a record to another company. A
  change also needs the rule to read.
- A rejected read, change, or delete gives **zero rows, not an error.** The code must check the number.
- Write `(SELECT ...)` around the functions, so the database calculates them once for each query. Add
  the indexes of `design.md` to the fields of the rules.
- A normal view skips the rules of its tables. Create it `WITH (security_invoker = true)`.

**Relations skip row security.** With several companies, a record could point to a customer of another
one. Avoid it by including the company in the relation:

```sql
ALTER TABLE customers ADD UNIQUE (company_id, id);
ALTER TABLE invoices ADD FOREIGN KEY (company_id, customer_id) REFERENCES customers (company_id, id);
```

## 5. By database
| Database | What to do |
|---|---|
| PostgreSQL | Section 4 |
| Supabase with its Data API | The same rules, with the differences below |
| Supabase only with Drizzle | Section 4, with a user that obeys the rules. The default connection skips them. Turn off the Data API, as `stack` says |
| SQL Server | It has its own row security. Follow its official page |
| MySQL, SQLite, and others without row security | There is no second barrier. Every query goes through one layer of the server that always adds the company and the owner, nobody uses the connection outside it, and the tests of section 6 are required |

**Supabase:**
- Who the person is comes from `(SELECT auth.uid())`, and the rules are `TO authenticated`.
- A new table needs a `GRANT` to be used from the Data API, and row security. They are two different
  things: the `GRANT` opens the table, and the rule chooses the rows. Never open one without the other.
- **Never decide a permission with `user_metadata`,** because the person can change it.
- If the role is inside the session token, a change does not apply until the token is renewed. For a
  sensitive action, read the role from the table.
- The secret key and `service_role` skip every rule. Use them only on the server, and never to answer
  what a person asked for.
- Functions with `SECURITY DEFINER` go in a schema that is not exposed, with `SET search_path = ''`.

**Separating the companies:** one shared database, as `PROJECT.md` says. Never create the same tables
again for each company. If the user chose one database for each company, the four questions are the same.

## 6. Tests
Try this by hand while you build, and write it as tests, which run when `tracking` says. Connect as the user of
the application, never as the owner, because the owner sees everything and the test would pass by mistake. Try
to read, change, and delete:

| Who | Expected |
|---|---|
| Nobody signed in | Nothing |
| A person, with the data of another one in the same company | Nothing, if their scope is `own` |
| A person, with the data of another company | Nothing |
| A person who writes the ID of another company in the request | Nothing |
| A person whose company has the module off | Nothing |
| A person with the permission | Only what their scope says |
| The next request on the same connection, without saying who it is | Nothing |

Official pages:
- https://www.postgresql.org/docs/18/ddl-rowsecurity.html
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/database/postgres/custom-claims-and-role-based-access-control-rbac
- https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically
- https://orm.drizzle.team/docs/rls
- https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- https://aws.amazon.com/blogs/database/multi-tenant-data-isolation-with-postgresql-row-level-security
- https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/approaches/storage-data
