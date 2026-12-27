---
name: versions
description: Decides the version number of the project and publishes it. Covers which numbering system to use, when each number goes up, the list of changes in CHANGELOG.md, the Git tag, the GitHub Release, urgent fixes, and test versions. Use before moving changes to main, when the user says "publish version", asks which number comes next or what changed between versions, or when a published version has a problem, in any language. It is not for the versions of the dependencies or of the toolkit.
license: MIT
compatibility: Requires Git 2.36 or later. GitHub Releases need GitHub CLI (gh). Works with any language and any AI agent.
metadata:
  author: KinsuLabs
  version: "1.0"
---

# Version rules

Goal: each time something is published, anyone can know which version it is, what changed, and how to
go back to that exact code.

```
finished changes in development -> number -> list of changes -> user's yes -> development
   -> staging (if used) -> user's yes -> main -> tag -> GitHub Release
```

## Where each thing lives
| What | Where |
|---|---|
| The number of the next or current version | The version file of the project, such as `package.json` or `pyproject.toml` |
| What changed for the people who use it | `CHANGELOG.md`, at the root, with the numbering system in its introduction |
| The exact code of each version | An annotated Git tag in `main`, such as `v1.4.0` |
| The announcement | The GitHub Release of that tag, with the same text as `CHANGELOG.md` |

- **`.agents/TOOLKIT.md` is not yours.** It holds the version of the KinsuLabs toolkit. Never use it or
  change it for the version of the project.
- **Do not write in `CHANGELOG.md` in each task.** `docs/PROGRESS.md` already records the work, and two branches
  would collide. The list is written once, when the version is prepared.
- **If the project already has its own way** of numbering, tagging, or publishing, follow it. If it goes
  against a rule of this file, say so and ask.

## What always needs a clear yes
1. The number and the list of changes, together with the merge of their branch.
2. Publishing: the merge into `main`, the tag, the GitHub Release, and the package if there is one.
   Say if it deploys the application.

`workflow` asks for the yes of each merge. Join both in one question, so you do not ask twice. If someone
else must approve, `workflow` says how to check it.

**A published version never changes.** Do not move, replace, or delete its tag, and do not use its
number again, even if it lasted one minute. A mistake is corrected with a new version.

## 1. The numbering system
Read the introduction of `CHANGELOG.md`. If the file does not exist, this is the first version: read
"The first version" in `references/special-cases.md`. Ask only then.

| System | Example | When |
|---|---|---|
| **Semantic (SemVer), recommended** | `1.4.2` | Almost always: web applications, APIs, and packages. The number says how much care the change needs |
| **Calendar (CalVer)** | `2026.12.0`: year, month, and order in that month | The date is what matters, and nobody has to prepare for a change. For example, a website with content that is updated every month |

- Use only one. Do not mix them, and do not change it without a decision of the user.
- In CalVer, write the month without a zero (`2026.2.0`), because the format of npm does not allow `02`. The last
  number starts at 0 each month, and grows with each publication. In section 2, do only the steps 1 to 4.

## 2. Which number goes up
In `MAJOR.MINOR.PATCH`, look at the change from the side of the people who use the project, not at how
much code changed:

| Goes up | When | Example |
|---|---|---|
| **MAJOR**, `1.4.2` to `2.0.0` | Something that worked stops working, or someone must do something to continue | A feature is removed |
| **MINOR**, `1.4.2` to `1.5.0` | There is something new or better, and everything before still works. Also when you announce that something will be removed | A new report |
| **PATCH**, `1.4.2` to `1.4.3` | It only corrects something that was wrong, or changes something that nobody notices | A total was wrong |
| **None** | Nothing that is published changes | Only tests, or documents of the team |

**What counts as MAJOR depends on who uses it:**

| Project | It is MAJOR when |
|---|---|
| Website or web application | A feature or a role is removed, a saved address stops opening, people must create their account or their data again, or a file that they export or import changes its format |
| API | A route or a field is removed or renamed, a new required field appears, a value changes its type or its meaning, a permission becomes stricter, or an error changes its code |
| Package or library | A function that others use is removed or changes how it is called, or it needs a newer version of its language |

A new design where people can do the same is MINOR. An internal change of the database is not MAJOR, unless
another program reads it. Updating a dependency is PATCH if nobody notices it.

**Steps**
1. Update what you know: `git fetch origin --tags`.
2. Find the last version: `git describe --tags --abbrev=0 --match "v[0-9]*" origin/main`. Check that it is
   the same as the first entry of `CHANGELOG.md`. If not, stop and tell the user.
3. Check that `development` has everything from `main`:
   `git log --oneline --no-merges origin/development..origin/main` must be empty. If it shows an urgent
   fix, bring it back first, as `references/urgent-fixes.md` of `workflow` says.
4. List the changes: `git log --first-parent --format="%h %s%n%b" <last tag>..origin/development`.
5. Propose the number with the type of each commit, and then correct it with the tables above:

   | Commit | Proposes |
   |---|---|
   | `!` before the colon, or `BREAKING CHANGE:` | MAJOR |
   | `feat` | MINOR |
   | `fix`, or `refactor` and `chore` that change what is published | PATCH |
   | `docs`, `test`, and the rest of `chore` | None |

   **The type is a clue, not the answer.** Someone can write `fix` and break an address. For each change, ask:
   "Can someone who used the previous version continue without doing anything?" Open the change if its text
   does not tell you.
6. **The biggest change decides, and the number goes up only once.** Three new features and ten corrections go
   from `1.4.2` to `1.5.0`. The numbers to the right go back to 0. They are not decimals: after `1.9.0` comes
   `1.10.0`.

- **Before 1.0.0,** anything can change: something new or a break raises MINOR, and a correction raises PATCH.
  Go to `1.0.0` when real people depend on it. Propose it, and the user decides.
- **Before removing something,** announce it in a MINOR version, with what to use instead. Remove it in
  the next MAJOR.
- In an application, the user can choose a MAJOR for an important launch. Never go lower than the tables say.
  If the user asks for it, explain who would be affected.

## 3. Prepare the version
Do this when the user wants to publish what is in `development`. If the project uses `staging`, do it before
moving to `staging`, so that you test exactly what you will publish. It needs no task and no plan.

**First, the checks before publishing,** when they apply:
- Dependencies: `references/dependencies.md` of `security`.
- Data of people: "Before publishing" of `compliance`.
- Migrations: `references/migrations.md` of `database`.

Correct what they find before you prepare the version, because a correction changes `development`. Then:

1. Look for another version that is not published yet: a `chore/release-` branch or pull request, or a first entry
   of `CHANGELOG.md` without its tag. If there is one, continue it. Do not create a second one.
2. Create the branch from `development`, as `workflow` says: `git switch -c chore/release-1.5.0`.
3. **Change the number** in the version file. With npm: `npm version 1.5.0 --no-git-tag-version`. It also
   updates `package-lock.json`, and does not create a commit or a tag. "Version not changed" means that it already
   has that number. In another language, use its own tool. If
   there is no version file, the tag and `CHANGELOG.md` are enough: do not create one.
4. **Write the entry** at the top of `CHANGELOG.md`, below the introduction:

   ```
   ## 1.5.0 - 2026-12-27

   ### Added
   - Export the sales report to Excel (#41)

   ### Changed
   - **Breaking:** `total` now includes taxes. Use `subtotal` for the previous value (#44)

   ### Fixed
   - The date filter includes the last day (#39)
   ```

   | Title | For |
   |---|---|
   | Added | Something new |
   | Changed | It worked well, and now it works in another way |
   | Deprecated | It still works, and it will be removed. Say when, and what to use |
   | Removed | It does not exist anymore |
   | Fixed | It was wrong |
   | Security | A correction that protects people. Say that they must update, but not how to attack |

   - Use only the titles that you need, in this order, in the "Documentation" language of `PROJECT.md`.
   - Write for the person who uses it: what they can do now, not what you did in the code. Do not copy the
     commits. Leave out what nobody notices.
   - Join in one line the changes that are part of the same thing, and add its task.
   - Each **Breaking** says what to do to continue.
   - If only invisible changes are published, write one line, such as "Internal improvements".
   - The date is the day you expect to publish. If it moves a few days, leave it: the tag has the exact one.
5. Commit both files: `chore: release 1.5.0`. Run the checks of the project.
6. Show the complete entry, and ask only for what your settings need, plus the merge. Here the yes can come before
   the pull request exists, because the message already shows everything that it changes. This is the only
   exception to showing its link first, as `workflow` asks. If something changes after the yes, ask again:

<example>
**The next version is 1.5.0.** You have 1.4.2.
- **Why:** there is something new, the report in Excel, and everything before still works.
- **It is not 2.0.0,** because nobody has to change anything.

| What changed for people | Task |
|---|---|
| Added: export the sales report to Excel | #41 |
| Fixed: the date filter includes the last day | #39 |

Three internal changes do not appear, because nobody notices them.

This only saves the number and the list in `development`. It does not publish anything yet.
Can I upload the branch, open the pull request, and merge it into `development` when its checks pass?
</example>

If something else enters `development` before it is published, repeat section 2 and update this same entry and
number in a new `chore/release-` branch. A number that did not reach `main` can still change.

## 4. Publish it
Before you ask for the yes, repeat the checks of section 3 only for what changed since then, and confirm the backup
that `database` asks for, if there is a migration. Join the results in the same question.

1. Move the changes to `staging`, if it is used, and to `main`, as `references/environments.md` of `workflow` says. The
   question for `main` includes everything:

<example>
**Version 1.5.0 is ready to publish.** You tested it in `staging`.
1. Merge <link to the pull request> into `main`. **This updates the real application.**
2. Create the tag `v1.5.0`, which marks this exact code. It does not change afterwards.
3. Create the GitHub Release with the list of changes.

**To go back:** I would publish 1.5.1 with the previous code. This version does not change the database.
Do I publish it?
</example>

2. After the merge, mark that exact commit:
   ```
   git fetch origin
   git tag -a v1.5.0 <commit of the merge in main> -m "Version 1.5.0"
   git push origin v1.5.0
   ```
   Get the commit with `gh pr view <number> --json mergeCommit --jq .mergeCommit.oid`. Check that the version file
   has that number there: `git show v1.5.0:package.json`. Never use `git push --tags`, because it uploads every
   tag of the computer.
3. If merging deploys the application, wait until it finishes and check that it works. If it fails, tell the
   user and follow "A published version has a problem" in `references/special-cases.md`. The number is already used.
4. Create the announcement with the text of the entry, without its title. Save it in a new file inside the project, without
   adding it to Git, and delete it at the end:
   `gh release create v1.5.0 --verify-tag --title "1.5.0" --notes-file <file>`
   `--verify-tag` stops if the tag is not on GitHub. Without it, GitHub creates one from `development`, which is
   the default branch.
5. Finish with one short message: the number, the link, what you checked in the published application, and what
   the people must do, if there is a break.

Without GitHub, use the merges of `references/without-github.md`, create the tag on the computer, and skip the push
and the GitHub Release.

## Other situations
Read `references/special-cases.md` only for these:

| When | Section |
|---|---|
| The project has no `CHANGELOG.md` or no tags | The first version |
| Something published is broken | An urgent fix |
| A published version has a problem, or someone asks to go back or delete it | A published version has a problem |
| People outside the team will test before everyone | Test versions |
| It is a package for npm or another registry, a monorepo, a Docker image, or it needs an automatic tool | Packages, images, and tools |

## When you cannot ask
In an automatic review, or as a subagent, only propose the number and the list. Do not create the branch,
merge, tag, or publish.

Official pages:
- https://semver.org/
- https://keepachangelog.com/en/2.0.0/
- https://www.conventionalcommits.org/en/v1.0.0/
- https://calver.org/
- https://git-scm.com/docs/git-tag
- https://cli.github.com/manual/gh_release_create
