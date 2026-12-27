# Migrations and backups

A migration is a file with one change of the structure or of the data. The files are in Git, so every
database receives the same changes in the same order.

## 1. The path of a change
| Step | Where | Data | Who applies it |
|---|---|---|---|
| 1. Try it | Temporary database of the task | Invented | You, without asking |
| 2. Share it | The permanent local database, after the merge | Invented | You, with a yes |
| 3. Rehearse | `staging`, if the project uses it | Invented, or real data that was anonymized | The publishing process |
| 4. Publish | Production | Real | The publishing process, after the user's yes |

- **Step 1 is never skipped.** Create the database as "Temporary services" of the `docker` skill says. With
  Supabase, follow its section 7.
- Do not use the permanent local database to try a change. The other agents and worktrees use it.
- Without `staging`, say in the plan that the change goes from the tests to production, and rehearse with an
  amount of data similar to the real one if the table is large.
- A cloud copy, such as a branch of Supabase or Neon, can replace step 1 or 3. Check if it copies the real
  data and if it costs money, and ask before creating it.

## 2. Writing it
1. Update your branch first. Two branches can create a migration at the same time.
2. Create the file with the tool of the project, and **read the SQL that it wrote.** A renamed field can
   appear as one deleted and another new, and that loses the data.
3. Try it twice in the temporary database: from empty, and over the previous version with data.
4. Check the result by hand: the tables, the number of records, and the access.

| Tool | Create | Apply |
|---|---|---|
| Drizzle | `npx drizzle-kit generate --name=<name>`, or with `--custom` to write the SQL | `npx drizzle-kit migrate` |
| Supabase CLI | `supabase migration new <name>` | `supabase db reset` deletes the local data, so follow `docker`. The publishing process uses `supabase db push` |
| Another one | Its official page | Its official page |

- Use only one tool to create migrations. With Supabase and Drizzle, ask which one, and recommend Drizzle.
- **Drizzle:** do not use `drizzle-kit push` in a shared database, because it leaves no file to review.
  `migrate` applies all the pending ones in one transaction: if one fails, none stays. It can fail without a
  clear message, so check its exit code and the tables.
- **Never edit or delete a migration that another database already has.** Create a new one that corrects it.
- If two branches collide, keep the one that was merged first. Create yours again over it, only if it was
  not applied in any shared database.
- One migration has one purpose. Separate the changes of the structure from moving a lot of data.

## 3. Changes that do not break what is published
During the publication, the old code and the new database work together for a moment. So a change that
removes or renames goes in three steps, and the last one in a later publication:

| Step | Example: `name` becomes `first_name` and `last_name` |
|---|---|
| 1. Add | Create the new fields, empty. The code writes in the old and the new ones |
| 2. Move | Copy the existing data, in groups if there is a lot. The code reads the new ones |
| 3. Remove | When nothing uses `name`, delete it, with a recent backup |

- A new required field needs a default value, or the three steps.
- Before you add a rule such as `NOT NULL` or `UNIQUE`, count the records that do not meet it, and ask
  what to do with them.
- **Large tables:** a normal index stops the saves until it finishes. In PostgreSQL, use
  `CREATE INDEX CONCURRENTLY`. It cannot run in a transaction, so it does not work with
  `drizzle-kit migrate`: run it as a separate step of the publication. If it fails, it leaves an invalid
  index that must be deleted.
- Set a limit to wait, such as `SET lock_timeout = '5s'`, so a migration does not stop the application.

## 4. What a transaction can undo
| Database | Changes of the structure |
|---|---|
| PostgreSQL | Yes, almost all. Not `CREATE INDEX CONCURRENTLY`, or creating and deleting a complete database |
| MySQL | **No.** Each one is confirmed at once, and also confirms what was pending |
| Another one | Check its official page before you trust it |

After `COMMIT`, no transaction can undo anything in any database. That is why the backup exists.

## 5. Backup
Before a migration that changes or deletes real data:
1. **Look at what exists:** "Backups" in `PROJECT.md`, and the date of the last copy. The free plan of
   Supabase has no automatic copies.
2. **Make a recent one,** or ask the user to do it in the panel of the provider, with the steps.
3. **In another place:** a copy in the same server or volume is lost with it.
4. **Restore it in a new empty database,** never over the original. Compare the tables and the number of
   records. A copy that nobody restored is not a backup yet.
5. **Protect it:** it has real data. It does not go to Git, to the chat, or to the computer of a person. Say
   when it will be deleted, as `compliance` says.
6. After you restore a copy, delete again the people who were deleted after its date.

If there is no backup, do not continue. Tell the user what they could lose. Only they can decide to go
without it, and the decision goes in `docs/DECISIONS.md`.

## 6. Production
**You do not connect to production to write, and you do not ask for its password.** An agent with that access
already deleted the database of a company, with its copies, in seconds.

1. Prepare the migration, and finish the steps of section 2.
2. Show the user: what changes, how many records, how long it can take, if something stops, the backup, and
   how to go back.
3. If merging into `main` applies the migration, say it in the question of the merge. One yes covers both.
4. The publishing process makes sure that there is a backup, applies the migration, and then publishes the
   code. If the migration fails, it does not publish the code.
5. Only that process has the password of the owner, as a secret of the place where it runs.
6. Check the result with the user.

- **If the project has no publishing process for this,** propose it as its own task before the first
  migration in production. With GitHub, it can be a GitHub Actions job for `main` that waits for an approval.
- **Without GitHub,** give the user the exact command, and they run it in their own terminal.
- **Going back:** prefer a new migration that corrects the problem. Restoring a copy loses what people did
  after it, so it is the last option, and only the user decides it.
- **Urgent fixes** follow the same rules. The backup is not skipped.

Official pages:
- https://www.martinfowler.com/bliki/ParallelChange.html
- https://www.postgresql.org/docs/17/sql-createindex.html
- https://dev.mysql.com/doc/refman/8.4/en/implicit-commit.html
- https://orm.drizzle.team/docs/migrations
- https://supabase.com/docs/guides/deployment/managing-environments
- https://supabase.com/docs/guides/platform/backups
