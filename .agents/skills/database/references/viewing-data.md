# Seeing and trying the database

Use the "Database client" of `PROJECT.md`. If it is `[TO FILL]`, ask with the `stack` skill, only about that
part.

## 1. Opening it
| Client | How | Good for |
|---|---|---|
| Supabase Studio | It is included. On the computer: http://localhost:54323, with Supabase running. In the cloud: the panel of the project | Projects with Supabase |
| Drizzle Studio | `npx drizzle-kit studio`, and open https://local.drizzle.studio | Projects with Drizzle, without installing a program. Safari and Brave need an extra step, in its official page |
| DBeaver Community | A program for Windows, macOS, and Linux. Installing it needs a yes, as `terminal` says | Almost any database, and several at the same time |

Drizzle Studio is not for a server on the internet. It uses the connection of `drizzle.config.ts`, so check that it
is the local one.

## 2. Connecting to the local database
Give the user these values, taken from `compose.yaml` and from the services that are running. Never the password:

| Field | Value |
|---|---|
| Host | `localhost` |
| Port | The one of `docker compose port postgres 5432` |
| Database | `myapp`. The accounts are in `myapp_auth` |
| User | The one of the local service |
| Password | "The value of `POSTGRES_PASSWORD` in your `.env`. Copy it yourself, and do not paste it here" |

Before that, check that the service is running, as `docker` says. For a temporary database, the port is
different, and the password is `temporary`.

## 3. Reviewing a change
Tell the user where to look, with steps for this task:
1. Which table to open, and which fields are new.
2. What to do in the application, and which record should appear.
3. What should be rejected, such as a repeated email.
4. How to see it as another person. **The client usually enters as the owner, so it sees everything.** Seeing all the
   data there does not mean that the access rules fail. Try them in the application, with two accounts.

- Changing a value by hand is fine in the local database. A new table or field is always a migration.
- If you give a query, use one that only reads, with `LIMIT`.

## 4. Production
- Prefer the panel of the provider. If the user needs a client, use a user of the database that can only read.
- Recommend a different color or name for that connection, so nobody confuses it with the local one.
- You do not connect to it. The user looks, and tells you what they see without private data.

Official pages:
- https://supabase.com/docs/guides/local-development
- https://orm.drizzle.team/docs/drizzle-kit-studio
- https://dbeaver.io/
