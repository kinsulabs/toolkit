---
name: stack
description: Asks the user how people get access to the product, which roles it needs, and which technology to use for each part of the stack, recommends an option for their level, and saves the answers in PROJECT.md without installing anything. Use in the onboarding, when a task needs a part of the stack that nobody has chosen, or when the user says "update stack" or asks to choose or change a technology, in any language.
license: MIT
metadata:
  author: KinsuLabs
  version: "1.1"
---

# Stack

Goal: ask the user about each part of the technology stack, recommend an option that fits
their product and experience, and save the answers in `PROJECT.md`.

**This skill only fills `PROJECT.md`.** The only exception is an answer that changes after the
onboarding: its reason also goes in `docs/DECISIONS.md`, as `tracking` says. Do not install, create, configure, or sign up for
anything, and do not add items to the checklist in `ONBOARDING.md`. The `stack-install` skill
does it later, and only when the user asks for it.

## When to run it
Part 2 of `ONBOARDING.md` says if the first interview is finished.

| Situation | What to do |
|---|---|
| Part 2 has no mark | Run it. If some answers are already saved, continue at the first `[TO FILL]` and do not repeat the others |
| Part 2 has a mark | Do not run it by yourself. Follow the answers in `PROJECT.md` |
| The user asks to continue part 2, and it says "Left for later" | Run it, even if it has a mark. Continue at the first `[TO FILL]` |
| Part 2 has a mark, and the task needs a part that says `[TO FILL]` | Ask only about that part, save it, and continue with the task |
| The user says "update stack", or asks for it in their own words | Follow "Changing the stack", even if part 2 has a mark |
| You cannot ask questions, such as in an automatic review or as a subagent | Do not run it and do not mark anything. Continue with your task |

If the user prefers to leave it for later, at the start or in the middle, save the answers you
have, leave the rest as `[TO FILL]`, and write in the "Status" line of `PROJECT.md`:
`Left for later by the user on <date>.` Tell them that you will not ask again, and that they
can say "update stack" when they want to continue. Then mark part 2 as `ONBOARDING.md` says.

## Which path to follow
Read "Type" and "What we are building" in the "Product" table of `PROJECT.md`. If one is
empty, ask it first, as `project-setup` explains.

| Type | Path |
|---|---|
| Website | Only `references/website.md`. It is short, because most of the stack does not apply |
| Web application | `references/01-profile.md`. At its end, the user chooses the quick or the detailed path |

**Quick path (recommended).**
1. Ask in one message only what the earlier answers do not settle. Skip what does not apply:
   - Will people sign in? Upload files? Receive emails?
   - Does something run at a certain time, or take long, such as processing a video?
   - Will the product be in more than one language?
   - Will someone who does not program change the content often?
   - If they sell it: in which country is the business registered?
   - If they are advanced: do they expect few or many users at first? Does the team already
     work with AWS, or want its own server?
2. Open blocks 2 to 6 without asking their questions. For each part, take the option that they
   recommend for the user's level and answers. When a part is not needed, use "Not used".
3. Continue with block 7. It checks the result and shows the complete table, and the user
   accepts it or changes what they want.

**Detailed path.** Ask the questions of blocks 2 to 6, and then follow block 7.

Open one file at a time, in this order. Later questions depend on earlier answers. All of them
are in the `references/` folder of this skill:

| Block | File | Decides |
|---|---|---|
| 1 | `references/01-profile.md` | Experience level, access to the product, companies, roles, countries, and the kind of data |
| 2 | `references/02-application.md` | Frontend, UI library, backend, frontend cache, internationalization |
| 3 | `references/03-data.md` | Database, data access, authentication, file storage, backend cache, CMS, database client |
| 4 | `references/04-hosting.md` | Local environment, app, database, and cache hosting, SSL, domain protection |
| 5 | `references/05-services.md` | Email, payments, scheduled and background jobs, secrets |
| 6 | `references/06-operations.md` | Logs and monitoring, frontend error tracking, tests, backups |
| 7 | `references/07-review.md` | Checks that the answers work together, and closes the interview |

## How to ask
1. **Look first.** If the project already has code, read its dependency files and
   configuration, never its secrets. If they show an answer, propose it as the recommended
   one and say where you saw it.
2. **Use the user's language.** Translate the questions, options, and reasons. Do not
   translate the names of the technologies.
3. **Send one block per message**, with only the questions that apply. If your harness has a
   tool for multiple choice questions, use it, in several calls if it has a limit.
4. **Show the recommendation for their level first**, marked as recommended, with a short
   reason. Then show the other options, and always "Another one: tell me which".
5. **Explain each part in one simple sentence** for a beginner. For an advanced user, go
   straight to the options.
6. **Let them answer "recommended"** to accept a whole block.
7. **Do not ask what is already decided.** If an earlier answer settles a question, tell the
   user the result and the reason, and let them change it.

## Rules
- The user decides. Silence is not an answer. If they say "I don't know", explain the
  recommended option and ask if they accept it.
- If they choose something that is not in the list, accept it. Check on its official page
  that it is still maintained and that it works with the earlier answers. If there is a
  problem, say it once and respect their choice.
- Do not ask for a budget, and do not change a recommendation because of its price. If an
  option costs money, say so before they choose it. The `project-summary` skill calculates the
  complete cost later. Take prices and limits from the official
  page, not from memory. If you cannot open it, say that you could not check.
- The recommendations were checked on 2026-12-26. If an official page now says that a tool
  is closed, archived, or replaced, tell the user and propose the replacement it names.
- Never ask for passwords, keys, or tokens. This interview does not need them.

## How to save
- Save the access, the companies, the roles, the countries, the sensitive data, the minors, and
  the regulated industry in the "Product" table of `PROJECT.md`, and the
  technologies in its "Stack" table.
- In the detailed path, write the answers after each block, so an interrupted interview can
  continue. In the quick path, save block 1 when it is answered, and the rest when the user
  accepts the table. If the conversation ends before that, the next one asks the quick
  questions again.
- Change only the answers you asked about, the "Status" line when this file or block 7 says
  so, and "Product text" when a block says so. Change nothing else in that file.
- When development and production differ, write both, such as "Mailpit in development,
  Resend in production".
- When a part is not needed, write "Not used" and the reason.
- "Why" is one short sentence with the user's reason. If they accepted the recommendation,
  use the reason you gave them.
- Write in the documentation language set in the "Language" table. If it is not set, use
  English.

## Changing the stack
The user starts it with "update stack" or with a similar request in any language.
1. If they did not say what to change, show the current answers in their language and ask which
   part. If some parts say `[TO FILL]`, offer to continue with those.
2. Open only the file of that block and ask only about that part, with the current answer
   visible. If they already named the new technology, do not ask again: check it as "Rules"
   says.
3. Review the answers that depend on it with section 1 of `references/07-review.md`. For
   example, leaving Supabase affects the accounts, the files, and the backups. Show what else
   should change, and let the user decide.
4. Show the old and the new values, and save them when the user agrees. Update the date in the
   "Status" line, and keep what it says about the parts already installed.
5. Leave the marks of the onboarding as they are. If an answer changed, write the decision in
   `docs/DECISIONS.md`, as `tracking` says.
6. If the part they changed is already installed, say that the project still uses the old one.
   Do not install, move, or delete anything unless they ask.

If a website needs accounts, payments, or its own data, it is now a web application. Say it,
and if the user agrees, change "Type" and ask the blocks that were skipped.

If they want to start again, ask all the blocks, with the current answers as the recommended
ones.
