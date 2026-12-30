---
name: tracking
description: Defines how a task is planned with the user before writing code, and how its plan, progress, and decisions are recorded in docs/ so the project keeps its history. Covers plan mode, the questions to ask, the recommended model, the text of the issue, PROGRESS.md, DECISIONS.md, and the final message. Use before starting any task that changes files, such as a new module, an improvement, a bug fix, or maintenance, when a decision is made or changed, when finishing a task, or when the user asks what was done or why.
license: MIT
compatibility: Works with any AI agent. Plan mode is used where the tool has it.
metadata:
  author: KinsuLabs
  version: "2.6"
---

# Tracking rules

Goal: understand the whole task before writing code, and leave a record that lets anyone know
what was done, how, and why.

```
plan mode -> questions -> plan -> user's yes -> issue, branch, and plan file
          -> build one stage, stop, user's yes, next stage -> final audit -> final message
          -> the user tries it and confirms -> tests -> records -> closing
```

## The files
| File | What it holds |
|---|---|
| `docs/plans/` | One plan for each task. The folder appears with the first plan |
| `docs/PROGRESS.md` | The last 10 finished tasks, the newest first |
| `docs/PROGRESS_ARCHIVE.md` | The older ones. Do not read it completely: search it by ID, module, or word |
| `docs/DECISIONS.md` | The decisions, by section, and how far each one is applied |
| `docs/pending/` | The steps that only the user can do. The folder appears with the first one |

- **Language:** the "Documentation" answer in `PROJECT.md`, as the `language` skill says. The
  first time you write in one of these files, translate its titles and its introduction too.
  Never translate the IDs or the file names.
- **Never write a secret or the personal data of a real person** in these files or in an issue. Name the
  variable, not its value.
- If one of the three files is missing, create it with the format of this skill.

**Other documents that you create.** The name says what they are, so "clean project" can find them:

| Document | Name | In Git |
|---|---|---|
| Instructions that the user must follow outside the project, such as verifying a domain or creating an account | `docs/pending/PENDING_<name>.md`, such as `PENDING_email-domain.md` | Yes, with the task |
| Something that only you need to work, such as notes, or a script to try something | It starts with `TEMP_`, such as `TEMP_import-test.mjs` | Never |

- Create a `PENDING_` document only when the steps do not fit in one line of the final message, and there is no issue for them.
  Start it with the ID of the task and what does not work until it is done. Write each step as `- [ ]`, with its
  official link, and end with how to check that it works. Name it in the final message.
- Mark a step only when you checked it or the user says that it is done. Never delete the document yourself: "clean project"
  asks first.
- Do not create a document that nobody asked for to explain your work. That goes in the final message and in the plan.

## Which path to follow
| Task | Plan mode | Plan file | Progress entry |
|---|---|---|---|
| New module, improvement, bug, or maintenance | Yes | Yes | Yes |
| Urgent fix | Yes, with a short plan | Yes, written after the correction | Yes |
| Correcting what a "security audit" of `security` found | No. The audit changes no files, shows its list, and waits for a yes | Yes, one for all of them, as a bug | Yes |
| Removing the code left over that "clean project" found | No. The search changes no files, shows its list, and waits for a yes | Yes, one for all of it, as maintenance | Yes |
| Deleting finished `PENDING_` documents | No. The user confirms each one | No | No |
| Minimal change | No | No | Yes |
| Installing a technology with `stack-install` | No. That skill shows its own plan and waits for a yes | Yes, as maintenance | Yes |
| Updating the toolkit with `toolkit-update` | No. That skill shows its own list and waits for a yes | No | Yes |
| The onboarding, questions, and work that changes no files | No | No | No |
| Changing an answer of `PROJECT.md` with `stack` or `project-setup`, or saving the project summary | No. Those skills ask and show the change | No | No. If an answer changed, write the decision |
| Preparing and publishing a version with `versions` | No. That skill shows the number and the list, and waits for a yes | No | No. The tasks are already recorded |
| Moving finished changes between branches, such as `development` to `main`, or `chore/sync-main` | No. It needs the yes of `workflow` | No | No. The tasks are already recorded |

**A minimal change** has one clear result and stays where it is made: nothing else has to change
because of it. There are two kinds:
- **Only what the user sees:** any change of the interface that does not touch the backend, the
  state of the application, the data, the permissions, or how other parts work.
- **One value of a rule that already exists,** when it is written in only one place, and no saved record was calculated with it.
  If one was, follow `effective-dates`.

| Minimal | Not minimal |
|---|---|
| Changing a color, a text, an icon, a space, or the order of the elements | Changing a shared component in a way that makes other screens change their code |
| Changing one chart for another that uses the same data | The new chart needs other data from the backend, or a new library |
| A password of 12 characters instead of 10, when the number is in one place | The same change, when the service, the database, or another validation must change too |

Before you start, search who uses what you will change. If something else must change, or you
doubt, it is not minimal. The translations of a text, and the tests or documents that only repeat
the value, do not count as something else: update them in the same change. What people pay, and what a plan includes,
are never minimal, as `payments` says. If you discover it in the middle, stop, say it, and ask for plan mode.
If the change goes against a decision in `docs/DECISIONS.md`, ask first.

| Type | When | Template |
|---|---|---|
| New module | It does not exist yet | `assets/new-module.md` |
| Improvement | It exists, and it will do something new or better | `assets/improvement.md` |
| Bug | It does something wrong | `assets/bug.md` |
| Maintenance | The person who uses the application notices no change: dependencies, configuration, cleaning code, installing a tool | `assets/maintenance.md` |

If a request has two types or two purposes, propose two tasks.
What the review of `security` and `final-audit` find in the work of the task is the exception: it is corrected in
the same task, in its own commits.

## 1. Plan mode
Do not write code, and do not create the issue or the branch, until the user approves the plan.

1. **Check if plan mode is on.** If your tool does not tell you, ask the user to confirm it. Never
   suppose it.
2. **If it is off, ask for it and stop.** In one short message, say how to turn it on in this
   tool, and which model you recommend to plan. Both are in `references/plan-mode.md`. If your tool
   lets you turn it on yourself, propose it.
3. **If the tool does not have it,** say so, and follow the same steps without changing any file
   until the yes.

Do not ask for it again when you continue a task that already has an approved plan. Do ask when
the plan changes: see "If something changes".

**If you cannot talk with the user,** such as in an automatic run: work only with a plan that they already
approved. Without one, do not start. Say what is missing.

## 2. Look before asking
Read only what the task needs:
1. `PROJECT.md`: the product, the roles, the stack, and the tests.
2. `docs/DECISIONS.md`: the sections of this task.
3. `docs/PROGRESS.md`, and a search of the module in the archive.
4. The code of the module, and the code that uses it.
5. The skills that apply. What a skill already defines is not a question.

For a bug, find the cause now, as `debug` says. If it needs temporary logs, they need their own yes before the plan. The
diagnosis is part of the plan, and one yes covers both: do not ask for plan mode again after it.

## 3. Ask everything before starting
Ask until you can write the plan without supposing anything.

| Look for | What to ask |
|---|---|
| **Incompatibility.** The request does not fit with a decision, a finished task, or the architecture | Say what they asked, what it collides with, and its ID or file. Give the options, and what each one changes |
| **Ambiguity.** It can be understood or built in several ways, and no skill defines which one | Show the ways in simple words, with the difference for the user |
| **Missing details.** You would have to invent something | Who uses it, which data it needs, who can see or change it, what happens when it fails or is empty, the limits, how it looks, and what stays out |

- Ask the questions together, in the language of the user, with a recommended option and its
  reason. If your tool has multiple choice questions, use them.
- Say that they can answer "recommended". Silence is not an answer.
- Do not ask what the user, a file, or the code already answered.
- If an answer opens another question, ask again. When nothing is missing, stop asking.
- Never accept an incompatibility in silence. If the user prefers the new idea, the earlier decision is
  replaced: see "Decisions".

## 4. The plan
Fill the opening part of the template, and show it in the chat.

- **Criteria:** each one is something you or the user can check, with yes or no.
- **Tests:** if "Tests" in `PROJECT.md` names a tool, always add this criterion: "The tests pass,
  including the new ones of this task". It is the last one that you check: see section 7. Say which tests you will write,
  as section 3 of `tests` says. If that tool is not installed yet, say so and ask.
- **Stages:** name all the parts that the task needs, such as the data, the server, and the screen, or the layers that the
  architecture of the project has. Decide them now, because adding one later means moving code that already works. Then divide the
  work into stages, in order. Each stage is one part that the user can understand and review, and it says what will be ready at its
  end. If the task has only one part, it has one stage: do not divide it to have more.
- **Security:** if the task touches something in section 2 of `security`, add the criteria of the references
  that apply.
- **Model:** end with the model you recommend to build, the reason in one line, and how to change
  it. Follow `references/plan-mode.md`. The user decides, so do not wait for the change.

Ask for a clear yes. If the plan mode of your tool has its own button to approve the plan, that
approval is the yes, so do not ask twice. It covers this plan, its issue, its branch, its plan file, and the first
stage. It does not cover the next stages, a push, a merge, or anything that another skill always asks.

**Urgent fix:** the short plan includes the short diagnosis of `debug`. If the damage must stop before you know the cause, propose
that first. The correction is one stage. Answer the opening questions of `assets/bug.md` in one line each, and ask only what
you need to correct it safely.

## 5. After the yes
1. **The issue.** Follow section 2 of `workflow`. Its text is the opening part of the template. If the
   user already had a task, add the plan as a comment, and do not replace what they wrote. If the
   tasks use another language in `PROJECT.md`, translate it.
2. **The branch,** as section 3 of `workflow` says.
3. **The plan file,** in that branch: `docs/plans/<ID>_PLAN_<name>_<YYYY-MM-DD>_<HHMM>.md`

| Tasks in | ID | Example |
|---|---|---|
| GitHub Issues | The number | `12_PLAN_password-reset_2026-12-27_0959.md` |
| Jira or Linear | The key | `ABC-123_PLAN_password-reset_2026-12-27_0959.md` |
| No task | `T-` and the start date and time. Do not repeat them at the end | `T-20261227-0959_PLAN_password-reset.md` |

- The name is the short description of the branch. The time is the local time when the task started,
  read from the computer, without `:`, because Windows does not accept it.
- **Never use a consecutive number** for a plan, a progress entry, or a decision. Two agents that
  work at the same time would choose the same one.
- **Public repository:** if a bug lets someone enter or see data without permission, do not write
  how to do it in the issue, the plan, the progress, the decisions, the commits, or the pull request
  until the correction is published. Tell the user.

### Build one stage at a time
**When a stage is ready, stop, and wait for the user's yes before the next one,** even if everything went well.

1. Build only that stage. Check the types and the lint, and save its commits as the `git` skill says.
2. Send a short message: what you did, what the user can look at, and what the next stage does.
3. Stop. Do not start the next stage, or prepare its files, while you wait. Silence is not an answer.
4. If they ask for a change, make it, and ask again. If something fails, follow `debug`.
5. With the yes, mark the stage in the plan file, so that another conversation knows where to continue.

<example>
**Stage 1 of 3 is ready: the data.** The links to change a password are saved with their expiry.

- **Files:** `db/schema/reset-links.ts` and its migration, which works in a temporary database
- **Look at:** the link expires after one hour, and is deleted with the account
- **Next, stage 2, the server:** it creates the link, sends the email, and checks that the link was not used

Do I continue with stage 2?
</example>

- **The last stage has no message of its own:** it continues with section 7, and ends in the final message. The final audit is
  also only there, once, with the complete change.
- **The yes to a stage only opens the next one.** It does not authorize the tests, a push, or a merge.
- **There is no stop** in a plan of one stage or in a minimal change. `stack-install` already waits for a yes before each item.
- **If the user says that you do not have to stop,** continue to the end, only in this task, and write it in the plan.
- **If you cannot talk with the user,** finish the stage that is approved, leave the message, and stop.

### If something changes
Stop and ask when you find something that the plan does not answer. If the answer changes a
criterion, the data, the permissions, or another module, go back to plan mode, and update the plan and the
issue after the yes. If it is a detail, write it in the plan and continue.

## 6. Decisions
A decision is a choice between real options that the user made or approved, and that affects
later work. A detail that anyone can see in the code is not one. Write it in its section of
`docs/DECISIONS.md` when it is made:

```
### D-12-1 · Reset links expire after one hour
- **Date:** 2026-12-27 10:20
- **Module:** auth
- **Decision:** the link to change the password works for one hour, and only once.
- **Why:** a longer time gives more opportunity to someone who gets the email.
- **Applied:** Partial. Missing: the text of the email.
- **Files:** `lib/auth/reset.ts`. Replaced: none.
- **Skills changed:** none.
- **Plan:** `12_PLAN_password-reset_2026-12-27_0959.md`
```

- **ID:** `D-`, the ID of the task, and its order in that task. Without a task, use the date and time:
  `D-T-20261227-0959-1`.
- **Applied:** only one of these:

  | State | Meaning |
  |---|---|
  | Complete | Everything it needs is done |
  | Partial | Some is done. Always write what is missing |
  | Pending | Nothing is done yet |
  | No files needed | It only guides the work |
  | Replaced by `<ID>` | Another decision took its place |

- **Never delete or rewrite a decision.** Change only "Applied", "Files", and "Skills changed". If
  the decision changes, add a new one that says what it replaces, and mark the old one.
- **When a task completes an earlier decision,** update its state, and name that task.
- **If a decision contradicts a skill,** show both to the user, and propose a rule in `RULES.md`, which
  wins over the skills. Do not change a skill of the toolkit, because its updates would collide. Write the
  rule only with a yes, and write `RULES.md` and the name of the skill in "Skills changed".
- **`PROJECT.md` has the current answers.** Do not copy the first ones here. When one changes after the
  onboarding, write here only why it changed and what is still missing, and name its row.

## 7. Finish the task
A task is finished when it meets the criteria and its checks pass. If the project has tests, the user must
also confirm the work, and then the tests must pass. Not before.

**The tests run only after the user confirms.** People often change something when they try it, and each
change breaks tests that already ran. A test is what the test tool of the project runs, such as Vitest or
Playwright. Calling the server from the terminal with invented data, and applying a migration in a temporary
database are not tests: do them while you build.

**The user looks at the page, not you.** Do not open the application in a browser, take screenshots of it, or click through it,
before or after the confirmation.
- Check what does not need eyes: the types, the lint, the build, and the answer of an address from the terminal, such as with
  `curl`.
- What can only be seen goes in "Try it yourself", with what they should see, and in "Not checked". Never say that it
  looks right.
- If something looks wrong, ask the user for a screenshot, or for the text of the browser console.
- If the user asks you to look at something in the browser, do only that.
- The browser tests of the project, such as the ones of Playwright, are tests: they follow the rule above.
- If your tool verifies the page by itself, do not follow it, and tell the user once how to turn it off. In the desktop app of
  Claude Code, it is "Auto-verify changes", in the menu of the Browser pane. In VS Code, it is the setting
  `workbench.browser.enableChatTools`.

### Before the user confirms
1. **Write the tests** with the code, as `tests` says, and do not run them. The only exception is the test of a bug.
2. **Run the other checks:** types, lint, and build, if the project has them. If one command also runs the
   tests, run its other parts one by one.
3. **If the task has criteria of security,** do the review of `security`, and correct everything it finds.
4. **Do the audit of `final-audit`,** if the task changed code, and correct what it finds. Only what needs the user
   stays pending.
5. **Send the final message** of section 8, and wait. If the user says that something fails, follow `debug`: show the cause
   before you correct it. If the user asks for a change, make it, update its tests
   without running them, and ask them to try only that part.

The user confirms when they say, after that message, that the work does what they wanted. The yes to the plan
or to a stage is not that confirmation. If they ask you to run the tests before, do it.

- **If the project has no tests,** nothing has to wait: do "The records" before the final message, and ask in it
  for the push or the merge.
- **What has nothing new to try,** such as preparing a version, moving finished changes, or updating the toolkit,
  does not need this confirmation. Its checks leave out the tests: the pull request runs them, or you do if the user asks.
- **If you cannot talk with the user,** do not run them. Say that they are written and waiting.

### After the user confirms
Update the branch from its starting branch, as `workflow` says. Then run the tests in the order of section 2 of `tests`,
once and without a mode that stays watching. If one fails, find the cause, and then run again only that one:

| Cause | What to do |
|---|---|
| The test expects something different from what the user confirmed | Correct the test |
| The code is wrong, and correcting it does not change what the user tried | Correct the code, and say it in the closing |
| The correction changes what the user tried, a criterion, the data, or the permissions | Stop the tests. Explain it, follow "If something changes", and ask them to try only that part. Run the tests after they confirm it |
| It also fails in the starting branch, without your change | Say so, and propose a task for it |

- Never delete, skip, or weaken a test to make it pass. If it fails only sometimes, follow section 5 of `tests`.
- After two attempts with the same failure, stop and explain it.
- If the code changes after the tests, for example because of a review comment, update its tests, and ask before you run them
  again on the computer. The pull request runs them by itself.
- When they pass, follow section 4 of `final-audit`: look at what changed in the tests. Do not close or delete anything:
  the cleanup waits until the user says "clean project".

### Tests that run by themselves
Look for them before you show the plan, and ask there if something must change:
- **In a Git hook:** do not add them to one. Format and lint can be there. If the project already has tests in it, propose moving them to the pull request. Never
  skip a hook with `--no-verify`.
- **In GitHub:** they run in each push to a pull request, which is opened after the confirmation, and not in the other pushes.
  `setup/github.md` says how.
- **In the editor or the terminal:** do not leave a mode that stays watching.

### The records
When the tests pass, in the branch:

1. **Fill the closing part** of the plan. Take the files from Git, not from memory. Mark only the criteria
   that you checked, and write next to the others who must check them.
2. **Review the decisions** of the task and their state.
3. **Add the entry** at the top of `docs/PROGRESS.md`:

   ```
   ## P-12 · Password reset · 2026-12-27 11:45
   - **Type:** new module
   - **Module:** auth
   - **What:** people can change a forgotten password with a link in their email.
   - **How:** one page asks for the email, and another one checks the link and saves the password.
   - **Why:** they had to write to support to enter again.
   - **Decisions:** D-12-1
   - **Plan:** `12_PLAN_password-reset_2026-12-27_0959.md`
   ```

   The ID is `P-` and the ID of the task. A minimal change says "none" in "Plan", and can use one line for
   "What", "How", and "Why".
4. **Move the old ones.** If there are more than 10 entries, move the oldest to the top of
   `docs/PROGRESS_ARCHIVE.md`, exactly as they are. Do not summarize them.
5. **Check that nothing was lost.** Count the lines that start with `## P-` in both files, before and after:
   the total must grow by one, `PROGRESS.md` must have 10 or less, and no ID can be twice.
6. **Save the records** in their own commit, such as `docs: record task 12`. The plan can have its own
   commit at the start. This is the exception to keeping the documentation in the commit of the
   change, because it records the complete task.
7. Continue with the push and the pull request, as `workflow` says. Its description summarizes the plan,
   and names its file.
8. Send the closing of section 8.

**If two branches collide** in these files, keep both entries, order them by date, and repeat
steps 4 and 5. Never choose one side.

**If something fails after the records** and before the merge, correct it in the same branch, and update
the plan and the same progress entry. After the merge, it is a new bug.

## 8. The final message
Send it only once, when everything is built and only the confirmation and the tests are missing. During the
work, write only the message of each stage, short lines, or a question. Use the language of the user and simple words:

<example>
**Password reset is ready for your review.** People can change a forgotten password with a link in
their email.

| File | New or edited | What it is for |
|---|---|---|
| `app/forgot-password/page.tsx` | New | The page that asks for the email |
| `lib/auth/reset.ts` | New | Creates the link, and checks that it was not used and did not expire |
| `app/login/page.tsx` | Edited | It has the link "I forgot my password" |

**How it works:** the person writes their email, receives a link, and chooses a new password. The link
works for one hour.

**Try it yourself.** Run `npm run dev` and open http://localhost:3000/login
1. **The normal case:** press "I forgot my password" and write your email. You should receive the link.
2. **An error:** open the same link a second time. It should say that it was already used.
3. **A limit:** write an email without an account. It should show the same message, so nobody can
   find out who has one.

**Final audit:** 3 findings, 2 corrected and 1 waiting for you.

| Level | Where | What happened | State |
|---|---|---|---|
| 🔴 Critical | `lib/auth/reset.ts:42` | The link worked again after it was used | Corrected |
| 🟡 Warning | `app/forgot-password/page.tsx:18` | It repeated the email validation | Corrected: it uses `lib/validation.ts` |
| 🟡 Warning | `lib/email/send.ts:12` | I could not send a real email | **Waiting for you:** add the key `EMAIL_API_KEY` |

- **What I checked:** the types and the build
- **Tests:** 14 in 3 files, below. I will run them when you confirm
- **Security:** I reviewed the access, the limits, and the injected scripts. I corrected one link that accepted
  any address. To review it again, open a new conversation and write "security audit"
- **Not checked:** how the pages look, and how the email looks in Outlook
- **Performance:** `/forgot-password` gives its first answer in 0.04 s, and weighs 142 KB. When the user sees it: not measured, it needs Lighthouse
- **Decisions:** D-12-1, the link expires after one hour. Partial: the text of the email is missing
- **Saved in:** `docs/plans/12_PLAN_password-reset_2026-12-27_0959.md`

| Test file | Type | What it proves | Result |
|---|---|---|---|
| `lib/auth/reset.test.ts` | Unit | The link expires after one hour, and works only once | Not run |
| `lib/auth/reset.security.test.ts` | Security | Nobody can use the link of another person | Not run |
| `e2e/password-reset.spec.ts` | E2E | A person recovers their account, from the email to the sign in | Not run |

Does it do what you wanted? If you would change something, tell me now. If it is right, I will run the tests and,
if they pass, upload the branch and open the pull request.
</example>

**The closing.** After the tests, the records, and the pull request, send only two or three lines. Do not
repeat the final message. Without tests, there is no closing:

<example>
**Password reset is finished.** The 14 new tests and the 112 that already existed pass. I corrected one, which
expected the old text of the button. It is saved in P-12.

Can I merge <link to the pull request> into `development`? After that, write "clean project" to close the server of
port 3000 and remove the worktree.
</example>

- Include every scenario that changes for the user: the normal case, the errors, the limits, and each
  role, if there are roles. For a bug, start with the steps that caused it.
- Group the files if there are many.
- **If the task changed the database,** add the part "Database" after "How it works", with a table: each
  table or field, what changed, and what it is for. Below it, say the file of the migration, in which
  databases it is already applied and in which it is missing, how many existing records changed, if there is
  a backup, and how to go back. If nothing changed in the database, leave this part out.
- The questions follow `workflow` and `PROJECT.md`. If a push or a pull request needs a yes, the confirmation
  covers it only when the final message asked for it. If someone else approves, say who when you ask for the
  merge. Without GitHub, follow `references/without-github.md` of `workflow`.
- **If the task changed a screen, a list, an endpoint, a query, an upload, or a cache,** say how fast it is, as section 6 of
  `performance` says. One line is enough if everything is good. If not, use its table.
- The closing reports of `workflow`, `git`, `docker`, `secrets`, and `terminal` go inside this message. Do not send
  them apart.
- `stack-install` has its own final message. Use that one, and add only the "Saved in" line.
- The table of the final audit follows section 3 of `final-audit`. If the task left something open, the
  closing ends with the reminder of "clean project". Without a closing, put it after the merge.
- **The table of the tests** has one row for each file, as section 7 of `tests` says, also when there are many. The closing only
  says the result and what changed in the table.
- For a minimal change, two or three lines are enough.

## If the user asks what was done or why
Search the ID, the module, or the word in the records, and answer with the ID and the file. If it is not
there, look in Git, and say that it was not recorded. Do not invent the reason.
