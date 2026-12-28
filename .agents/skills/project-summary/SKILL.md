---
name: project-summary
description: Shows the user a complete summary of the project, with what they are building, which requirements are ready, how each one was installed, the technology stack by category, the estimated monthly cost for 10, 100, 1,000, and 10,000 users, and what is pending. Use at the end of the onboarding, or when the user asks for the project summary, the state of the setup, or how much the project will cost, in any language.
license: MIT
metadata:
  author: KinsuLabs
  version: "1.3"
---

# Project summary

Goal: give the user one clear picture of their project: what was decided, what is ready, what
it will cost, and what comes next.

**This skill only reads and explains.** It does not install, change, or decide anything. If an
answer is missing, show it as pending and do not ask for it here.

## When to run it
| Situation | What to do |
|---|---|
| The four parts of `ONBOARDING.md` have a mark | Show it once, as the close of the onboarding. Never repeat it by yourself |
| The installation of the stack is running or has just finished | Do not show it. `stack-install` has its own final message |
| The user asks for the summary, the state of the setup, or the cost | Show it, even if the onboarding is not finished. If they ask only for one section, show only that one |
| You cannot talk with the user, such as in an automatic review or as a subagent | Do not run it |

## Before you write it
1. Read `PROJECT.md` and `ONBOARDING.md` completely. They are the only source of the setup and the stack.
2. Check the versions that are installed now, with commands that change nothing:
   `git --version`, `node --version`, `gh --version`, and
   `npm ls @commitlint/cli husky --depth=0`. Skip the ones that do not apply.
3. Read `references/costs.md` and prepare the estimate. Skip it if the stack was left for
   later.

## What to show
Use the user's language, simple words, and these sections in this order. Leave out a section
only if it has nothing to say.

### 1. Your project
Two or three sentences: what they are building, if it is a website or a web application, and
how people get access. Add the companies and the roles if there are any.

### 2. What is ready
One table with every item of the checklist in `ONBOARDING.md`, in its groups:

| Requirement | State | Detail |
|---|---|---|
| Node.js | Ready | 24.21.0, installed in this setup |
| GitHub CLI | Ready | Session started, with SSH |
| commitlint | You declined it | Git does not check the messages |
| Branch protections | Not available | Your GitHub plan does not include them in private repositories |
| Task tool | Waiting | It needs a repository on GitHub |

- Use only these states: **Ready**, **You declined it**, **Not available**, **Left for later**,
  **Waiting**, and **Pending**. "Not available" is for something that cannot be done with the
  current plan or system, and its item says the reason. An item is ready only if it has a mark and no note.
- In "Detail", write the version, and say "installed in this setup" only if you did it in this
  conversation. If something is waiting, say what it needs.
- Never show the user's email, tokens, or the content of a secret.
- Start with one line, such as "9 of 15 requirements are ready".

### 3. How you will work
The languages, the branches, who approves a change, where the tasks are, and what you can do
without asking. One short line for each.

### 4. Your technology stack
One table for each category, only with the parts that the project uses:

| Category | Parts of the "Stack" table |
|---|---|
| **Application** | Frontend, UI library, backend, frontend cache, internationalization |
| **Data** | Database, data access, database client, authentication, file storage, backend cache, CMS |
| **Hosting** | Local environment, app hosting, database hosting, cache and queue hosting, reverse proxy and SSL, domain protection |
| **Services** | Email, payments, scheduled and background jobs, secrets |
| **Quality and operations** | Tests, logs and monitoring, frontend error tracking, backups |

Each table has these columns: **Part**, **Technology**, **What it does for you**, and **Why**.
When development and production differ, show both. Below the tables, name in one line the parts
that are not used.

Say if the stack is only chosen or already installed, as the "Status" line of `PROJECT.md`
says. If it was left for later, write only that, and that they can say "update stack".

### 5. What it will cost
The estimate of `references/costs.md`.

### 6. What comes next
- What was left for later or is waiting, and what each thing needs.
- The next step, only one. If the stack was left for later, it is saying "update stack". If it is
  chosen but its base is not installed, it is saying "install stack". If the base is installed, say
  that the project is ready and that the user decides what to build first.
- Never propose a module, such as authentication, and never ask the user to create an account in a
  service of the stack.
- The phrases they can use: "continue the onboarding", "update stack", "install stack",
  "final audit", "clean project", "security audit", "publish version", "update toolkit", and "project summary". Add
  "add gold weights" only if the user has Gold Weights or asks about it.

## After you show it
Offer once to save it in `docs/project-summary.md`, so the team can read it. If they accept,
write it in the documentation language of `PROJECT.md`, with the date, and follow the
`workflow` skill for the commit. If the file already exists, show what changes before you
replace it. `PROJECT.md` still has the decisions: the summary is only a picture of that day.
