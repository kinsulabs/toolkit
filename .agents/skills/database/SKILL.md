---
name: database
description: Rules for designing, changing, and protecting a database, including IDs, tables, indexes, enums, roles, modules, companies with separate data, row security, migrations, backups, transactions, audit, and deleting data. Use before creating or changing a table, a field, an index, a permission, or a migration, before running anything that changes or deletes data, or when the user asks how to see or connect to the database.
license: MIT
compatibility: Works with any AI agent. The SQL examples are for PostgreSQL 15 or later, also in Supabase. Other databases follow the same rules with their own tools.
metadata:
  author: KinsuLabs
  version: "1.4"
---

# Database rules

Goal: a database that is easy to understand, where each person reaches only what they should, and
where no change loses data by surprise.

This skill does not choose the database or install it, and does not decide which modules to build.

## Order of work
1. Run the quick check.
2. Read the files of `references/` that apply.
3. Put the design in the plan of the task, and wait for the yes.
4. Write the change as a migration, and test it in a temporary database.
5. Review the result, and add the database part to the final message.

## Quick check
Run it once per task:
1. Read "Database", "Data access", "Authentication", and "Database client" in `PROJECT.md`, and
   "Several companies with separate data" and "Roles". If one that you need is `[TO FILL]`, ask with
   the `stack` skill.
2. Read the current tables in the code or in the migrations. Do not suppose them.
3. Find out which database you are connected to: the name, the server, and if it is local. Never
   print the address, because it has the password. **If you cannot tell, treat it as production.**
4. Check the version: `SELECT version();`. Some rules depend on it.

## Which file to read
| When | Read |
|---|---|
| Creating or changing tables, fields, IDs, enums, or indexes | `references/design.md` |
| Roles, permissions, modules, companies, or row security | `references/access.md` |
| Creating the accounts, or connecting a person with their data | `references/accounts.md` |
| Creating or applying a migration, moving data, or making a backup | `references/migrations.md` |
| Deleting, deactivating, recovering, or recording who did what | `references/deletion-and-audit.md` |
| The user wants to see, connect to, or try the database | `references/viewing-data.md` |

## Related skills
Each one owns its topic. Do not repeat or change its rules here.

| Topic | Skill | If you cannot find it |
|---|---|---|
| Plan, questions, decisions, and final message | `tracking` | Show a short plan and wait for a yes |
| Local and temporary databases | `docker` | Ask before starting or deleting one |
| Passwords and addresses of the database | `secrets` | Never print one, and let the user write it |
| Branches, merges, and publishing | `workflow` | Ask before merging or publishing |
| Choosing the database or its client | `stack` | Ask the user |
| Plans, subscriptions, and how much each plan allows | `payments` | Only the payment provider says who paid. Lock the row of the company before counting |
| SQL injection, validation in each level, checking every request | `security` | Never join a value to the text of a query. The server checks the permission in every request |
| Sign-in, sessions, two factors, and closing an account | `authentication` | Use the tool of `PROJECT.md`, and build nothing by hand |
| Moments, days, appointments, and time zones | `dates` | Save the moments in UTC, and ask whose day it is |
| A setting that changes with time, and what happens to the records that used it | `effective-dates` | Save the value used in each record, and never recalculate a closed one |
| Which law applies, and how long each data is kept | `compliance` | Ask the user. Do not invent a period |

## Rules that always apply
1. **One ID for each table,** a UUID version 7. A code such as `PER-001` is never the ID.
2. **Ask before adding indexes.** Add only the ones that a real search needs.
3. **Closed by default.** Nobody reads or changes a record until a rule allows it.
4. **The database also validates:** required fields, unique values, ranges, and relations.
5. **Every change is a migration in a file.** Never change the tables of a shared database by hand.
6. **First in a temporary database,** then in `staging` if the project uses it, and then in production.
7. **You never write in production.** You prepare and test the change. The publishing process applies
   it, after the user's yes.
8. **A transaction does not replace a backup,** and a backup does not replace a transaction. Use both
   before you change or delete data that matters.
9. **Only invented data outside production.** Never copy real people to a computer or to a test.
10. **Accounts, private data, and public profile are three different things.** Never mix them in one
    table.

## What to ask, in simple words
Ask it with the other questions of `tracking`, only what the files do not answer. Always show what
you recommend and why.

| To decide | Ask |
|---|---|
| Tables | "Can one customer have several addresses, or only one?" |
| Indexes | "How will people look for this: by name, by date, by status?" |
| Access | "Who can see this: only its owner, the team, or the whole company? And who can change it?" |
| Modules | "Do all the companies have this part, or only some?" |
| Deleting | "If someone deletes this, must they be able to recover it? For how long?" |
| Audit | "Do you need to know later who changed this?" |

Never ask a beginner "which fields need an index". Ask how they will search, and propose the fields.

## What the plan must show
When a task changes the database, add this to the plan:
- **Tables and fields:** new, changed, or removed, with the reason for each table.
- **Relations:** what happens to the related records when one is deleted.
- **Indexes:** each one, and the search that needs it.
- **Access:** who can read, create, change, and delete.
- **Existing data:** what happens to it, how many records are affected, and if something can be lost.
- **How to go back,** and which part cannot be undone.

## Changing or deleting data
This is about the data, not the structure. In a temporary database that you created, you can do it
without asking, as `docker` says. In any other one:
1. Count what will change, with the same condition: `SELECT count(*) ... WHERE ...`.
2. Show the user the number, a few IDs, the exact command, and what cannot be undone. Wait for a
   clear yes. Never show private data.
3. If the data cannot be created again, make a backup first, as `references/migrations.md` says.
4. Run it in a transaction, and compare the number of affected records with step 1. If it is
   different, cancel with `ROLLBACK`, and tell the user.
5. Confirm with `COMMIT`, and check the result.

- Never run `UPDATE` or `DELETE` without `WHERE`.
- Do not leave a transaction open while you wait for an answer. It can block the other people.
- In production, prepare it as a migration. Do not run it yourself.

## Transactions in the code
Use one when several changes only make sense together, such as creating an order and reducing the
stock. If one fails, none is saved.

- Keep it short. Never call another service inside it.
- An email, a payment, or a call to another service cannot be undone. Save the change first, with a
  record of what is pending, and do the external action after the `COMMIT`. This way a failure can be
  repeated without doing it twice.
- To change a number, such as a balance or the stock, use one operation of the database
  (`SET stock = stock - 1 WHERE stock > 0`). Do not read it, calculate, and save it.
- A transaction does not cover two databases. See `references/accounts.md`.

## Queries
- Ask only for the fields and records you need. Every list has a limit and pages.
- Do not repeat one query for each row of a list. Ask for them together.
- For long lists, continue after the last ID instead of skipping thousands of rows.
- The server uses a pool of connections. With a server that starts and stops for each visit, such as
  Vercel, use the pooled address of the provider.

## Review before finishing
- [ ] The migrations work in an empty database, and also over the previous version.
- [ ] Person A cannot read, change, or delete the data of person B. With companies, company A cannot
      reach company B either. You tried it by hand, and its test is written.
- [ ] A person without the permission, or with the module off, is rejected. You tried it by hand, and its
      test is written.
- [ ] Every new table has its access rules, and every index has a reason.
- [ ] No real data, password, or address is in the code, the migrations, or the tests.
- [ ] The temporary database was deleted, as `docker` says.

Try them by hand in the temporary database before the final message, because the user cannot see these
problems in the screen. The written tests run after the user confirms, as `tracking` says. If the project
has no tests tool yet, say so.

## After finishing
Do not send a separate report. The final message of `tracking` has a part for the database: what
changed, in which database it is applied, the backup, and how to go back.
