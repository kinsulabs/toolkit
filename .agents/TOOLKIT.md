# KinsuLabs toolkit

The versions of the toolkit, the newest first. The first one is the version of this project. The
`toolkit-update` skill reads this file, so do not edit it. To update, tell your agent "update toolkit".

## 1.6.0 - 2026-12-28
One new phrase, for the members of Gold Weights.
- **New:** say "add gold weights" to add the paid skills of KinsuLabs to your project. It uses the GitHub session that you already have, shows
  you the list, and waits for your yes. If you are not a member, nothing changes for you.
- **Changed:** "update toolkit" also updates Gold Weights, if your project has it. If that part fails, the free part stays updated,
  and nothing is deleted.

## 1.5.0 - 2026-12-27
One phrase to clean the project, a simpler rule for passwords, and an agent that spends less.
- **New:** say "clean project" to close the servers, remove the finished worktrees and the temporary files, and find the code that
  nothing uses any more. It asks before deleting code or anything that has unsaved work.
- **New:** the steps that only you can do are saved in `docs/pending/`, with names that start with `PENDING_`. "clean project" asks if
  you finished them, and deletes them only if you say yes.
- **New:** the README has all the phrases that you can say to your agent.
- **Changed:** nothing is cleaned by itself at the end of a task any more. The agent only reminds you of the phrase.
- **Changed:** a password needs 10 characters, one number, and one special character. Before, it was 15 characters without other
  requirements. A stricter rule stays where a regulation asks for it.
- **Changed:** the agent does not start subagents, because they used more tokens than they should. The only exceptions are
  research, or when you ask for one. In Claude Code, it always asks for your permission first.
- **Changed:** `final-audit` is done by the same agent, once. If you want a second opinion, it gives you a prompt for a
  new conversation.
- **After updating:**
  - If the project already has accounts with passwords, do not change their rule. Say what is different, and let the user
    decide. Never block the people who already have a password.
  - If there are old worktrees or servers open, tell the user about "clean project". Do not close anything during the update.

## 1.4.1 - 2026-12-27
Two cases of `effective-dates` that were not clear.
- **Fixed:** two changes that start the same day. The second one replaces the first one, and you see it before you say yes.
- **Fixed:** a temporary value, such as a discount of one month. It is saved together with the return to the normal value, and
  cancelling it gives back the value that was there before.
- **Fixed:** `final-audit` compares an urgent fix with `main`, where it starts, and not with `development`.
- **Fixed:** the document of `workflow` also says that every task starts from `development`, also with `staging`.

## 1.4.0 - 2026-12-27
One new skill, for the changes that can rewrite the past.
- **New:** the `effective-dates` skill, for what happens to the existing records when a price, a rate, or a policy changes. You
  see how many records change, and the result before and after, before you say yes.
- **Changed:** in `money`, a new price or tax can also reach the open records, such as a draft. The closed ones never change.
- **Changed:** changing a value that saved records already used always needs a plan.
- **Changed:** `workflow` now says it clearly: every task starts from `development`, also when the project uses `staging`.
- **After updating:**
  - If the project already changes settings that other records use, do not change it. Tell the user if old records read the
    value of today, and propose a separate task.

## 1.3.0 - 2026-12-27
Three new skills, for what costs the most when it fails: charging, dates, and money.
- **New:** the `payments` skill, to charge without repeating or surprising. It covers trials, moving up or down a plan, failed
  payments, refunds, chargebacks, and the limits of each plan.
- **New:** the `dates` skill, so each person sees the correct day and hour, and can choose their time zone.
- **New:** the `money` skill, with a ready module to show, read, and calculate amounts, in the currencies of Latin America.
- **Changed:** the `database` skill saves money as a whole number in the smallest unit, no longer as `numeric`.
- **Changed:** `security` no longer rejects a repeated message of a service only because its date is old.
- **Changed:** when a person closes their account, their plan is cancelled in the payment provider before any data is deleted.
- **Changed:** a change of what people pay, or of what a plan includes, always needs a plan.
- **After updating:**
  - If the project already saves amounts or dates in another way, do not change them. Say what is different, and propose a
    separate task. Never change the type of a column with real data during the update.
  - If the project already charges, do not change it. Compare it with `payments`, and show the user what is different, starting
    with what can charge twice or give access without a payment.

## 1.2.0 - 2026-12-27
Two new skills, to write better code and to review it, tests that wait for your yes, and fast checks in GitHub.
- **New:** the `code-quality` skill, with good practices for writing code, and a ready configuration of ESLint and Prettier.
- **New:** the `final-audit` skill. The agent reviews its complete work before you try it, corrects the errors, and shows
  you a table with what it corrected and what needs you. At the end, it closes the servers and worktrees it opened. You
  can also say "final audit" or "final cleanup".
- **New:** automatic checks for the pull requests, in `setup/templates/`. They use a cache, run at the same time, and use
  the cheapest machine of GitHub that works.
- **Changed:** the agent writes the tests while it builds, but runs them only after you try the work and confirm it.
  First you receive the final message, and then a short closing with the result.
- **After updating:**
  - If the project runs its tests in a Git hook or in each push, show it to the user, and propose running them in the
    pull request, as "Automatic tests" in `setup/github.md` says. Do not change it without a yes.
  - If the project has code in JavaScript or TypeScript, offer to prepare ESLint and Prettier in their own task, as
    "Existing code" in `references/linter.md` of `code-quality` says. Do not install them during the update.
  - If the project already has files in `.github/workflows/`, compare them with `references/automatic-checks.md` of
    `workflow`, and show the user what would be faster or cheaper. If it uses `task-status.yml`, propose changing its
    `runs-on` to `ubuntu-slim`. Do not change them without a yes.
  - If there are old worktrees or servers open, offer "final cleanup". Do not close anything during the update.

## 1.1.0 - 2026-12-27
Five new skills, for the parts of a project that are hardest to correct later.
- **New:** the `versions` skill. Say "publish version" to choose the number, write what changed, and publish it.
- **New:** the `database` skill, to design your tables and test each change before it touches real data.
- **New:** the `authentication` skill, for accounts, passwords, the second factor, and sessions.
- **New:** the `security` skill. Say "security audit" to review the complete project.
- **New:** the `compliance` skill, to find which privacy rules apply to your product, with drafts of legal documents.
- **New:** `.npmrc`, which waits 7 days before using a new version of a package, and an item for npm in `ONBOARDING.md`.
- **After updating:**
  - If the project already has a database or accounts, do not change them to follow the new skills. Say what is
    different, and let the user decide.
  - If the project is already published, tell the user that the next move to `main` will ask for its first number.
  - If the project already had its own `.npmrc`, propose adding the line `min-release-age=7`.

## 1.0.0 - 2026-12-27
The first version with a number.
- **New:** the `toolkit-update` skill. Say "update toolkit" to receive the new versions without losing your changes.
- **New:** `RULES.md`, for the rules of your project. No update changes it.
- **If your project is from before this version,** you also receive what it does not have yet: the guided
  onboarding, and the skills `stack`, `stack-install`, `docker`, `secrets`, `tracking`, and `project-summary`.
- **After updating:**
  - If the project has `ONBOARDING-PREREQUISITES.md`, `ONBOARDING.md` takes its place. Move the marks
    and their notes to the new file, and ask for a yes to delete the old one.
  - If the box of `AGENTS.md` was "Project setup" and had an X, the "Onboarding" box takes its place. Mark
    part 1 of `ONBOARDING.md`, leave the box empty, and ask the user if they want to continue with
    the other parts now or leave them for later.
