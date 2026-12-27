# Block 3: Data

Where the database lives in production is a question of block 4.

## 1. Database
| Level | Recommend | Why |
|---|---|---|
| Beginner | Supabase | PostgreSQL with accounts, files, and a visual panel already included |
| Intermediate, advanced | PostgreSQL | The same database, without depending on one provider |

Other options: another one, or no database.

## 2. Data access: how the code talks to the database
Skip it if there is no database.

| Backend | Recommend | Why |
|---|---|---|
| Next.js or NestJS | Drizzle | The tables are written in TypeScript, so the code and the AI know their exact shape. It works the same in both, and NestJS maintains an official package for it |
| Another one | The maintained library that its official documentation recommends | Each backend has its own. Look for it, and show the page where you found it |

- The database is used only from the server, never from the browser.
- With Supabase, Drizzle usually connects with a role that skips the security rules of the
  tables, so the server must check every permission. If the project uses only Drizzle for its
  data, recommend turning off Supabase's Data API.
- If the user asks for Prisma, tell them that version 8 changed how it works. On 2026-12-26,
  Better Auth did not support it yet, and NestJS asked to install version 7. Check it again.
- Other options: another one.

## 3. Authentication: how people sign in
Skip it if the product has no accounts.

| Level | Recommend | Why |
|---|---|---|
| Beginner | Supabase Auth | It comes with the database and needs the least configuration |
| Intermediate, advanced | Better Auth | A TypeScript library that keeps the accounts under the control of the project, in their own database, apart from the application |

- Supabase Auth needs a Supabase project. If a beginner chose another database, recommend
  Better Auth. If Better Auth does not work with the chosen backend, look for a maintained
  library that does.
- Tell the user where the accounts are kept. Supabase Auth uses the same database of the
  application, in a separate part that its API does not show. Better Auth uses another database with
  its own password, as the `database` skill says.
- Read "How people get access" and "Roles" in `PROJECT.md`, and tell the user what they need:
  - Internal use: turn off the public sign-up. People enter with the account of the company (SSO),
    or by invitation. The `authentication` skill explains how, when its task starts.
  - Roles and companies: tables in the database of the application, as the `database` skill says.
    The server and the database check them. Do not use the admin or organization plugins of
    Better Auth for them, because the rules of the application could not read them.
  - External license: people still sign in here. The server checks the license after that.
- The server checks the role in every action. Hiding a button is not enough.
- Last option: build it from scratch. Say that it can need a lot of unnecessary
  configuration, and that a mistake exposes the accounts of the users.
- Other options: another one.

## 4. Several companies: how to keep their data separate
Skip it if "Several companies with separate data" is "No" or "Not used" in `PROJECT.md`.

| Level | Recommend | Why |
|---|---|---|
| All | One shared database, where each record says which company it belongs to | It is the easiest to maintain, and one change reaches every company |

- Every query must filter by company on the server. Add the row security of PostgreSQL as a
  second barrier, with a role that cannot skip it, in case the code forgets one filter.
- Other option: one database for each company. Recommend it only if a contract or a law asks
  for it, because each one needs its own updates and backups.
- Save it in the "Product" table, such as "Yes. One shared database, separated by company".

## 5. File storage: images, documents, and other uploads
Skip it if nobody uploads files.

| Level | Recommend | Why |
|---|---|---|
| Beginner | Supabase Storage | It is in the same place as the database and the accounts |
| Intermediate, advanced | RustFS in development, Amazon S3 in production | Both use the S3 API, so the same code works in the two places |

- If a beginner did not choose Supabase, recommend the second option.
- If the user asks for MinIO, tell them that its open source repository was archived in
  April 2026 and no longer receives security fixes.
- Other options: another one.

## 6. Backend cache: results the server keeps ready to answer faster
Skip it if there is no backend.

| Level | Recommend | Why |
|---|---|---|
| Beginner, intermediate | None for now | A new product with few users does not need it, and it can be added later |
| Advanced | Valkey, in Docker on the computer and managed in production | It is open source and compatible with Redis, so the same libraries and code work. It can also hold the queues |

- Block 4 decides where it lives in production.
- If the user asks for Redis, accept it. Some providers, such as DigitalOcean, now offer
  Valkey in its place.
- Other options: another one.

## 7. CMS: a panel to edit the content without touching the code
First ask if they really need one: "Will someone who does not program change texts, articles,
or images often?" Skip the question if there is no frontend.

- If the answer is no, save "Not used" and do not recommend any. The content stays in the
  code or in the database, and a CMS can be added later.
- If the answer is yes, ask if they want to set one up for this project. If they do not, save
  "Not used" with that reason. If they do:

| Level | Recommend | Why |
|---|---|---|
| All | Sanity | It has a ready editing panel that can live in the same project, and it stores the content for them |

- The records of the product, such as orders or accounts, go in the database, not in the CMS.
- In Sanity's free plan, the content datasets are public. Tell the user that private ones
  need a paid plan, and never to keep personal or secret data there.
- Other options: another one.

## 8. Database client: a program to see the data
Skip it if there is no database.

| Case | Recommend | Why |
|---|---|---|
| Supabase | Supabase Studio | It is already included, on the computer and in the cloud |
| Another database, with Drizzle | Drizzle Studio | It opens in the browser, without installing a program |
| Any other case | DBeaver Community | It is free, and works with almost any database |

- Other options: another one, or none for now.

Official pages:
- https://dbeaver.io/ and https://orm.drizzle.team/docs/drizzle-kit-studio
- https://supabase.com/docs
- https://orm.drizzle.team/docs/overview and https://docs.nestjs.com/data/drizzle
- https://supabase.com/docs/guides/database/drizzle
- https://better-auth.com/docs
- https://better-auth.com/docs/plugins/admin and https://better-auth.com/docs/plugins/organization
- https://supabase.com/docs/guides/database/postgres/custom-claims-and-role-based-access-control-rbac
- https://www.postgresql.org/docs/current/ddl-rowsecurity.html
- https://valkey.io/docs/
- https://github.com/rustfs/rustfs
- https://github.com/minio/minio
- https://www.sanity.io/docs and https://www.sanity.io/pricing
