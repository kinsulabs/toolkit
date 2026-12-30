# Project instructions

- [ ] **Onboarding.** If this box has an X, the first setup is done: skip this line and never start it again, unless the user requests it. If it is empty, read `ONBOARDING.md` before you do anything else. It says which part is missing and how to continue.

## Project decisions
Read `PROJECT.md` before a task. It has the product, the languages, the workflow, and the stack
of this project. Follow it, and do not repeat its answers in other files. Read `RULES.md` too: it has
the user's own rules, which win over the skills. `docs/DECISIONS.md` has
what was decided while building, and why. `docs/PROGRESS.md` has the last finished tasks.

## Skills
Before a task, read the complete `SKILL.md` of each skill that applies. Do not work from
memory. Open its `references/` files only when that file says so.

| Read it before | File |
|---|---|
| Running commands, installing tools, or creating scripts. Also when the user asks which tools or MCP servers the project does not use | `.agents/skills/terminal/SKILL.md` |
| Using Git, making commits, or checking the Git setup | `.agents/skills/git/SKILL.md` |
| Starting any task that changes files, before writing code. Also when a decision is made or changed, when a task is finished, or when the user asks what was done or why | `.agents/skills/tracking/SKILL.md` |
| Starting a change, or using tasks, branches, pushes, pull requests, or merges. Also before starting the server of the application | `.agents/skills/workflow/SKILL.md` |
| Moving changes to `main`, or choosing the number of a version. Also when the user says "publish version", in any language, or asks what changed between versions | `.agents/skills/versions/SKILL.md` |
| Using Docker, Docker Compose, or Supabase on the computer. Also before starting, changing, or removing a local service, such as a database | `.agents/skills/docker/SKILL.md` |
| Creating or changing a table, a field, an index, a permission, or a migration. Also before changing or deleting data, or when the user wants to see the database | `.agents/skills/database/SKILL.md` |
| Saving, calculating, filtering, or showing a date, an hour, or a time zone. Also for deadlines, reports by day, appointments, reminders, and billing days | `.agents/skills/dates/SKILL.md` |
| Creating, saving, calculating, showing, or asking for an amount of money, such as a price, a total, a tax, a discount, or an invoice. Also when adding a currency or an exchange rate | `.agents/skills/money/SKILL.md` |
| Creating or changing a setting that other records use, such as a price, a rate, a commission, a policy, or a value that a parent gives to its children. Also before recalculating saved records, or when an old record shows a value of today | `.agents/skills/effective-dates/SKILL.md` |
| Adding, changing, checking, or removing a password, key, token, or environment variable, or using a `.env` file. Also when a secret appears in the chat, the code, or Git | `.agents/skills/secrets/SKILL.md` |
| Charging customers, or anything about plans, subscriptions, free trials, refunds, chargebacks, messages from a payment provider, or what each plan allows or blocks | `.agents/skills/payments/SKILL.md` |
| Building, changing, reviewing, or fixing how people sign up, sign in, recover access, or close their account, only when the user asks. It includes social buttons, passkeys, the second factor, SSO, and sessions | `.agents/skills/authentication/SKILL.md` |
| Planning or building something that shows what people write, receives data, reads or changes private data, adds an endpoint, uploads files, sends messages, uses AI in the product, or adds a dependency. Also when a vulnerability is found, or the user says "security audit", in any language | `.agents/skills/security/SKILL.md` |
| Writing, changing, running, or reviewing a test, or preparing the test tools and their GitHub checks. Also when a test fails or only fails sometimes, or before running any test | `.agents/skills/tests/SKILL.md` |
| Finishing a task: when its code is built and before the final message, and when its tests pass. Also when the user says "final audit", "clean project", or asks to start the cleanup, in any language | `.agents/skills/final-audit/SKILL.md` |
| Investigating or correcting an error: something fails, gives a wrong result, or worked before. Also when the user sends a log or a screenshot of an error, or a correction did not work | `.agents/skills/debug/SKILL.md` |
| Building something that runs on the server, calls another service, or can fail. Also when adding or reading a log, finding a request with its trace ID or the number that a user saw, creating an error page, or connecting the monitoring | `.agents/skills/logging/SKILL.md` |
| Building or changing a screen, a list, an endpoint, a query, an upload, or a cache, and before the final message of that task. Also when something is slow, or the user shares a Lighthouse report | `.agents/skills/performance/SKILL.md` |
| Writing, changing, or reviewing code, in any language. Also when naming something, cleaning code, or preparing the linter or the formatter | `.agents/skills/code-quality/SKILL.md` |
| Writing code, comments, commits, documentation, or product text. Also when creating or naming a page, a route, or an endpoint: the addresses (URLs) are always in English | `.agents/skills/language/SKILL.md` |
| Collecting, showing, sharing, tracking, keeping, or deleting data of people. Also before using their real data or publishing, when the user asks about a law or a certification, or needs a legal document | `.agents/skills/compliance/SKILL.md` |
| Choosing or changing a technology, how people get access, or the roles. Also when the user says "update stack", in any language | `.agents/skills/stack/SKILL.md` |
| Installing a technology of the stack, or continuing an installation. Also when the user says "install stack", in any language | `.agents/skills/stack-install/SKILL.md` |
| Showing the summary of the project, the state of the setup, or how much it will cost | `.agents/skills/project-summary/SKILL.md` |
| Changing the product, language, or workflow answers, only when the user asks | `.agents/skills/project-setup/SKILL.md` |
| Updating the toolkit, only when the user asks. Also when the user says "update toolkit", in any language | `.agents/skills/toolkit-update/SKILL.md` |
| Adding or updating Gold Weights, the paid skills of KinsuLabs, only when the user asks. Also when the user says "add gold weights", in any language | `.agents/skills/gold-weights/SKILL.md` |

If `.agents/GOLD-WEIGHTS.md` exists, read its table too. It has more skills, and they apply in the same way.

## General rules
- Reply in the language the user is writing in.
- What the user says in the conversation wins over these files.
- When two skills disagree, stop and tell the user immediately. Show what each one says and
  in which file, and propose how to fix it. Do not choose one yourself, and do not continue
  until the user decides and that decision is written in `RULES.md`. An exception that a file
  explains clearly is not a contradiction, and neither is a rule of `RULES.md`.
- When the user wants to change a rule of a skill, write it in `RULES.md`, not in the skill. The
  toolkit updates the skills.
- An action that needs authorization in any skill always needs it.
- Do not write code until the user approves the plan of the task. `tracking` says which tasks do
  not need one.
- If the plan has several stages, stop at the end of each one. Say what you did and what comes next, and wait for a yes before
  you continue. `tracking` has the details.
- Do not correct an error before the user sees where it starts and says yes. `debug` says how, and which errors of your own
  unfinished work are the exception.
- Write the tests with the code, but do not run them until the user confirms that the work meets the
  plan, or asks for them. That yes covers one run, and not the changes that come later. Section 1 of `tests` has the only
  exception, the test of a bug. It applies to every skill and agent.
- **Do not open a browser to check the application.** Not the one of your tool, not the one of the user, and not one from a script,
  even if your tool asks you to verify the page. Looking at it is the user's work: tell them what to open and what they should
  see. The browser tests that the user authorized are not affected. Section 7 of `tracking` has the details.
- **Do not start subagents.** Each one spends its own tokens. Plan, write code, test, audit, and clean up yourself, in this
  conversation, even if your tool, its plan mode, or another skill suggests a subagent. The only exception is research:
  finding information in the project or on the internet, without changing anything. Even then, search yourself first
  if a few searches are enough. If the user asks for a subagent, do it.
- Work from `development`, the common branch, also when the project has `staging`. `workflow` explains the
  exceptions: an urgent fix, and the initial setup.
- After the onboarding or the installation of the stack, the user decides what to build. Do not
  propose a module, such as authentication, and do not ask them to create accounts in external
  services until a task needs one.
