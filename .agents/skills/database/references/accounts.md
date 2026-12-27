# Accounts, private data, and profiles

## 1. Three groups
| Group | What it has | Where | Who reads it |
|---|---|---|---|
| **Account** | Email to sign in, password hash, sessions, second factor | The accounts service, or its own database | Only the accounts tool |
| **Private data** | Document, address, phone, date of birth | `private_details`, in the application | The person, and who has a permission for it |
| **Profile** | Visible name, photo, biography, social networks | `profiles`, in the application | As the product decides |

- **Public does not mean that it is not personal.** A name and a photo are personal data too. The person
  must know what others see, and `compliance` applies to them.
- Ask only for the data that a function needs today.
- The profile uses the same ID as the account. The rest of the application points to `profiles`.
- **The preferences go in their own table,** `user_preferences`, with `user_id`, `time_zone`, and `format_locale`, such as
  `es-CO`. Only the person reads and changes them, because a time zone says where someone lives. `dates` and `money`
  say how to use them.
- Do not copy the email to the profile "just in case". If the application needs it, such as for an
  invoice, it goes in the private data.

## 2. Where the accounts live
The accounts are kept apart, so that someone who steals the database of the application does not take
the passwords and the sessions too.

| "Authentication" in `PROJECT.md` | Where the accounts are | What to tell the user |
|---|---|---|
| Better Auth | Another database, with its own user and password | See section 3 |
| Clerk, Auth0, or another service | In that service | It costs money when it grows, and the provider keeps the data |
| Supabase Auth | **The same database,** in the schema `auth`, which is not exposed in its API | It is an accepted exception, because it needs the least configuration. If someone steals the complete database, they take both parts |

- **The separation works only with different passwords.** Two databases that open with the same user are
  one door.
- With a separate database, the application cannot use a foreign key, a join, or one transaction for
  both. See section 4.
- Companies, members, and roles are not accounts. They go in the application, as `access.md` says. Do not
  use the organization or role plugins of the accounts tool for them.

## 3. Better Auth in its own database
It can be in the same server of PostgreSQL, as another database. It does not need another container.
In production, the user can choose another server for more separation.

1. Create the user, the database, and close the door. **PostgreSQL lets every user enter a new database,
   so the `REVOKE` is required:**
   ```sql
   CREATE ROLE auth_app LOGIN;
   CREATE DATABASE myapp_auth OWNER auth_app;
   REVOKE CONNECT ON DATABASE myapp_auth FROM PUBLIC;
   REVOKE CONNECT ON DATABASE myapp FROM PUBLIC;
   GRANT CONNECT ON DATABASE myapp TO app_user;
   ```
   The passwords come from `.env`, as `secrets` says. Never write one in a file with SQL.
2. Use one variable for each connection, such as `DATABASE_URL`, `AUTH_DATABASE_URL`, and
   `MIGRATION_DATABASE_URL` for the owner. The server of the application does not receive the last one.
3. Give Better Auth its own connection, and save its IDs as `uuid`:
   ```ts
   export const auth = betterAuth({
     database: new Pool({ connectionString: process.env.AUTH_DATABASE_URL }),
     advanced: { database: { generateId: "uuid" } },
   });
   ```
   With `"uuid"`, PostgreSQL creates random IDs (version 4). To use version 7:
   - **PostgreSQL 18 or later:** after its migration, change the default value of `id` in each of its
     tables: `ALTER TABLE "user" ALTER COLUMN id SET DEFAULT uuidv7();`
   - **An earlier version:** use `generateId: () => uuidv7()`, with the library of `design.md`. Better Auth
     then saves the ID as text in its own tables. In the application it is still a `uuid`.
4. Keep its migrations in another folder, apart from the ones of the application.
5. **Check it:** connect as `app_user` to `myapp_auth`. It must say `permission denied`.

## 4. Keeping the two parts together
There is no transaction for both, so one can work and the other fail.

- **When the account is created:** create the profile in the server. If it fails, the account already
  exists without a profile. So, when a person enters without a profile, create it again. The operation must
  be safe to repeat: `INSERT ... ON CONFLICT (id) DO NOTHING`.
- **When it is closed:** deleting the account does not delete the profile. Save the request in a table, such
  as `deletion_requests`, and close the sessions first. Then complete each part: the application, the files,
  and the account at the end.
  If one fails, a job tries again until all are done. See `deletion-and-audit.md`.
- **Supabase:** the profile can point to `auth.users`. If a trigger creates it and fails, nobody can
  register, so test it. `ON DELETE CASCADE` is fine for the profile, but never for invoices or other
  records that must stay.

Official pages:
- https://better-auth.com/docs/adapters/postgresql
- https://better-auth.com/docs/concepts/database
- https://better-auth.com/docs/concepts/users-accounts
- https://supabase.com/docs/guides/auth/managing-user-data
- https://supabase.com/docs/guides/auth/third-party/overview
