# KinsuLabs toolkit

The versions of the toolkit, the newest first. The first one is the version of this project. The
`toolkit-update` skill reads this file, so do not edit it. To update, tell your agent "update toolkit".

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
