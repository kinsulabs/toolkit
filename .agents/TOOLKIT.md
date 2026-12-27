# KinsuLabs toolkit

The versions of the toolkit, the newest first. The first one is the version of this project. The
`toolkit-update` skill reads this file, so do not edit it. To update, tell your agent "update toolkit".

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
