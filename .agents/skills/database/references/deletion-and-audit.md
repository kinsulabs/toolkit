# Deleting data and recording actions

## 1. Which kind of deletion
Ask what each table needs. Do not add `deleted_at` to all of them: every query must remember the filter,
and the relations stop protecting.

| Data | What to do |
|---|---|
| Something that a person may want back, such as a project or a document | **Soft delete,** with a time limit |
| Invoices, payments, and the audit | **Not deleted from the application.** An invoice is cancelled with another record |
| Sessions, codes, temporary files, drafts | **Real deletion** |
| The personal data of someone who asks to be deleted | **Real deletion,** or making it anonymous. See section 3 |

## 2. Soft delete
- Use `deleted_at timestamptz`, empty while the record is active. It says that it was deleted, and when.
- **Filter in one place:** a view with `security_invoker`, or one function of the server. Do not repeat the
  condition in each query.
- A value that cannot repeat needs a partial index, as `design.md` says.
- Decide what happens to the related records, and recover them together.
- **Always with an end:** a job deletes them for real when the time limit passes. The user decides the limit
  with `compliance`, and 30 days is a good start. Deleting for real is not optional.
- Tell the person how long they can recover it.

## 3. People: deactivate is not delete
They are two different options, and the person must see both:

| | Deactivate | Delete |
|---|---|---|
| What the person wants | A pause | That their data disappears |
| Can they come back? | Yes, until the time limit | No |
| In the database | `deactivated_at` in the same table, such as `profiles` | The personal data is deleted or made anonymous |
| Accounts | They cannot sign in, except to reactivate, and not if the company deactivated them, so save who did it. See `authentication` | The account is deleted |

**Do not move the person to another table,** such as `users_deactivated`. Everything that points to them would
break, two tables would need every change, and the space it saves is small. If the user asks for it,
explain it, and propose the date. If the table is really large, use a partial index.

**When the time limit of a deactivated person passes,** follow the policy of `compliance`: warn them, and
delete their data.

**To delete a person:**
1. Confirm who they are, as `authentication` says. If they are the only Owner of a company, they must choose
   another one first.
2. Show what is deleted, what stays, why, and for how long.
3. Delete the private data, the profile, their files, and the account. If the accounts are in another
   database, follow section 4 of `accounts.md`.
4. For records that must stay, such as invoices, keep only what the law asks for. For shared content, such as a
   comment, remove the author.
5. Record that it was done, with the ID and the date, without the name or the email.
6. The copies are deleted when they expire. If one is restored before, delete the person again.

- Hiding the data, or keeping it in a table called `deleted_users`, is **not** deleting it.
- Changing the name for a code, while another table can say who it is, is not anonymous either.

## 4. Audit
A table that says who did what. Record the actions that matter, not every reading:
- Changes of roles, permissions, and modules.
- Creating, changing, or deleting important records, such as payments.
- Exporting data, and entering as a platform admin.
- Deactivating, recovering, and deleting people.

Ask the user which others they want to follow. The accounts tool records the sign-ins.

| Field | What it has |
|---|---|
| `id`, `created_at` | When |
| `actor_id`, `actor_type` | Who: a person, the system, or a migration |
| `company_id` | In which company |
| `action` | What, such as `invoices.delete` |
| `record_type`, `record_id` | On what |
| `changes` | The fields that changed. Old and new values only if they are not personal or secret |
| `request_id`, `source` | The `trace_id` of `logging`, to find the logs of that request, and from where: the web, the API, or a job |

```sql
GRANT INSERT ON audit_log TO app_user;  -- never UPDATE, DELETE, or TRUNCATE
```

- **Only adding.** The application cannot change or delete it. With row security, it also needs a rule to
  insert. Reading it needs its own permission.
- **In the same transaction** as the action. If the audit fails, the action is not saved.
- `actor_id` and `record_id` are not foreign keys, so the record stays when the person is deleted.
- **Never save** passwords, tokens, keys, complete documents, names, or emails. For personal data, write only the
  name of the field: "phone changed".
- The IP address is personal data. Save it only if `security` needs it, with a time limit.
- `compliance` says how long it is kept. A job of the owner deletes the old ones.
- If people change data directly from the browser, such as with Supabase, use a trigger, because the code of
  the server does not see it.
- The owner of the database can still change the audit. If a law or a customer asks for proof, send a copy to
  another system.

Official pages:
- https://www.edpb.europa.eu/system/files/2026-02/edpb_cef-report_2025_right-to-erasure_en.pdf
- https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- https://brandur.org/soft-deletion
