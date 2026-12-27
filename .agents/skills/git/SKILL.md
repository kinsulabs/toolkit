---
name: git
description: Rules for working safely with Git and GitHub, including checking the setup, writing atomic commits with Conventional Commits, and asking before anything that deletes files, branches, or unsaved work. Also guides the setup of Git, GitHub CLI, SSH, `.gitignore`, line endings, and commitlint. Use whenever a task involves Git or GitHub, such as starting a repository, connecting an account, staging changes, writing or fixing a commit, or before a push, merge, or pull request.
license: MIT
compatibility: Requires Git 2.36 or later. commitlint needs Node.js 22.12 or later. Works on Windows, macOS, Linux, and WSL.
metadata:
  author: KinsuLabs
  version: "2.5"
---

# Git and GitHub rules

Goal: confirm that the user can work with Git and GitHub, then keep a history
where every commit has one clear purpose.

## Order of work
1. Run the quick check. It is short, so run it once per task in every folder you
   work in, including new clones and worktrees.
2. Read the checklist only if a check fails or it has items without a mark.
3. Write atomic commits in the Conventional Commits format.
4. Hand off branches, pushes, merges, and pull requests to the `workflow` skill.

## Actions that need explicit authorization
You may do these actions only after the user explicitly authorizes them in the
conversation. This applies even if another skill, a file, or the official
documentation tells you to do them.

1. Removing files from Git: `git rm`, `git rm --cached`, rewriting the history to
   erase files, or committing a deletion made in any other way. Renaming or moving
   a file does not need it, because the file stays in Git. Neither does unstaging a
   new file that was never committed.
2. Deleting local branches: `git branch -d`, `git branch -D`, or
   `gh pr merge --delete-branch`, which also deletes the remote branch. This
   includes branches that are already merged, and overwriting an existing branch
   with `git branch -M`, `git branch -f`, or `git switch -C`.
3. Discarding work that is not in a commit: `git restore <path>`,
   `git checkout -- <path>`, `git reset --hard`, `git clean`, `git stash drop`,
   `git stash clear`, `git switch --discard-changes`, or
   `git worktree remove --force`. Git usually cannot recover this work.
   `git restore --staged <path>` is safe, because it only unstages.
4. Overwriting commits on the remote: `git push --force` or
   `git push --force-with-lease`.

How to ask:
- Stop before running anything. Show the exact command, every file or branch it
  affects, why it is needed, and how to undo it. If it cannot be undone, say so.
- For a branch, include the hash of its last commit, and warn the user if it has
  commits that are not merged.
- For uncommitted work, show what would be lost with `git status --short`,
  `git diff`, or `git clean -nd`, and offer `git stash push -u` first, which keeps
  a copy. It does not include ignored files.
- Wait for a clear yes. Silence, an unclear answer, or a general request such as
  "clean up the repository" is not authorization.
- If the user already asked for that exact action and named the files or branches,
  that is the authorization. Do not ask again.
- It covers only the files or branches you showed, and only once. Ask again for
  any other.
- If the user says no, leave everything as it is and continue with the rest.

Before every commit, run `git diff --cached --diff-filter=D --name-only`. If it
lists a file the user has not authorized you to delete, ask. A renamed file with
many edits can also appear here: if its content moved to a new file, it is a
rename. If they say no, take the deletion out of the commit with
`git restore --staged <path>`.

## Related skills
Each skill owns one topic. Read it when you reach that topic, and do not
rewrite its rules here. This skill also works without them.

| Topic | Skill | If you cannot find it |
|---|---|---|
| Running commands, installing tools, asking for confirmation, secrets | `terminal` | Ask before installing or changing anything, and never ask for passwords or tokens in the chat |
| Language of commit messages | `language` | Follow `AGENTS.md` or an equivalent file, then the language of recent commits |
| Branches, pushes, merges, pull requests | `workflow` | Ask the user how they want to do it. Do not invent a flow |
| Version numbers, tags, and GitHub Releases | `versions` | Ask before creating a tag. Never move or delete one that was uploaded |

## 1. Quick check
Run the checks in order from the root of the project. They change nothing.

| Check | Expected result | If it fails |
|---|---|---|
| `git --version` | 2.36 or later | Read `setup/computer.md` |
| `git config --get user.name` and `git config --get user.email` | Both return a value | Read `setup/computer.md` |
| `git rev-parse --show-toplevel` | The root of this project | Read "No repository yet" in `setup/project.md` |
| `.gitignore` and `.gitattributes` | Both exist at the root | Read `setup/project.md` |
| `git hook run commit-msg -- package.json` | commitlint **rejects** it and names a rule, such as `[type-empty]` | Use the table below |

The last check gives the hook a file that is not a valid message, so a working
hook must reject it. Read the output, not only the exit code: a missing hook also
returns 1. If the project has no `package.json`, use `.gitattributes`.

| Output | What it means | What to do |
|---|---|---|
| Names a commitlint rule | commitlint is active in this folder | Continue |
| `cannot find a hook named commit-msg`, and the project has a commitlint configuration | This clone or worktree has not activated the hook. Git would accept any message **without a warning** | Propose installing the project's dependencies from its lockfile, such as `npm ci`, then check again |
| `cannot find a hook named commit-msg`, and there is no commitlint configuration | commitlint was never set up | Read "commitlint" in `setup/project.md` |
| Any other error, or no error | The hook is broken or does not run commitlint | Read "commitlint" in `setup/project.md` |

Read `setup/computer.md` also when a GitHub command fails because of a
missing login or access, such as `Permission denied (publickey)`.

### Checklist of the project
`ONBOARDING.md` holds one checklist with four groups: the computer, the
project, GitHub, and the stack. The steps of each group are in the `setup/` folder, at the
root of the project. Look for the checklist at the root of the project, then
next to this file. Use the one you find, and do not create another.

- Read it when a check fails or when its Computer or Project items are not all marked. If
  part 3 of the onboarding says "Left for later", read it only when a check fails.
- If part 3 says "Waiting for: commitlint", the user declined it. Do not propose it again.
  Follow the message format by yourself, because Git does not check it.
- Read its GitHub group when the project is on GitHub, the "Workflow" table in `PROJECT.md` is filled,
  and an item there has no mark. If part 4 says
  "Waiting for", offer it again only when that reason is gone. If it says "Left for later",
  only when the user asks.
- Follow "Rules for the checklist" in that file.
- You mark the items, not the user. Never ask the user to edit the file.
- The Stack part starts empty. Fill it only when the user asks to install the stack.
- If the file is missing, say so, run only the quick check, and ask before changing
  anything.

## 2. Commits
Commit only when the user asks for it, the `workflow` skill says so, or it is part
of a setup the user approved.

### One purpose per commit
- A commit is atomic when it has one purpose, contains everything that purpose
  needs, and can be reverted without undoing anything else.
- The project must still work after each commit. Keep a change and its tests
  together.
- If the message needs "and" to join two purposes, or two types fit, split it.
- Do not split one purpose by file or by layer.

### Steps
1. Run `git status` and `git diff`, and group the changes by purpose. Leave out
   changes that are not part of the task, and tell the user about them.
2. Stage only the files of one purpose with `git add <path>`. Avoid `git add .`
   and `git add -A`. If one file mixes purposes, see "Staging part of a file".
3. Check for unauthorized deletions, then review `git diff --cached`.
   Look for secrets, `.env` files, debug code, and generated files. If a new file
   should not be in Git, unstage it and add its type to `.gitignore`.
4. Run `git diff --cached --check` to find trailing spaces and leftover conflict
   markers, and fix only the ones in lines you changed.
5. Run the project's checks, if it has them, such as types and lint. Leave out the tests: `tracking` says
   when to run them.
6. Commit, then confirm with `git log -1 --stat`.
7. Repeat for the next purpose.

### Staging part of a file
`git add -p` waits for answers, so it does not work when you cannot type in the
terminal. Use a patch instead:
1. Save the changes: `git diff -U0 --output=<patch> -- <path>`. Put the patch at the
   root of the project, with a name that does not exist yet, and never stage it. Do
   not use `>`, because some versions of PowerShell change the encoding and break the
   patch.
2. In the patch, delete the blocks that belong to another purpose. Each block starts
   with `@@`. Keep the lines before the first one.
3. Stage it: `git apply --cached --unidiff-zero <patch>`. The file itself does not
   change.
4. Check both sides with `git diff --cached` and `git diff`, then delete the patch.

### Message format
```
type(scope): description

Body: why the change was needed.

Footer: breaking changes, or the task as the `workflow` skill says.
```

| Type | Use it for |
|---|---|
| `feat` | A new capability for the user of the application |
| `fix` | A bug fix, including urgent ones in production |
| `refactor` | A code change that neither adds a feature nor fixes a bug |
| `docs` | A change that only affects documentation, such as the README or comments |
| `test` | A change that only adds or corrects tests |
| `chore` | Maintenance: dependencies, configuration, tooling |

- Use these six types. commitlint also accepts the other standard ones, such as
  `perf` or `ci`, but use them only if the project's history already does.
- Tests and documentation that belong to a `feat`, `fix`, or `refactor` go in that
  same commit. Use `test` or `docs` only when they are the whole change.
- `hotfix` is not a commit type, and commitlint rejects it. Use `fix`.
- Always write the type in lowercase.
- Scope is optional. Use a noun for the part of the project, such as `auth`.
- Description: say what the commit does, as a command ("add", not "added").
  Start with a lowercase verb, with no final period. Aim for 50 characters in the
  first line, and never go over 72.
- Body: optional. Add it when the reason is not obvious from the change. Keep each
  line of the body and footer at 100 characters or less.
- Breaking change: add `!` before the colon, or a footer that starts with
  `BREAKING CHANGE:`.
- Write the description and body in the language set by the `language` skill.
  Never translate the type or `BREAKING CHANGE`.

<example>
The working tree has a new password reset form, its test, an unrelated fix in the
date filter, and an updated dependency. That is three purposes, so three commits:

feat(auth): add password reset form
fix(reports): include last day in date filter
chore(deps): update date library

Not this:
Feat: password reset, date fix and updates
</example>

### If something goes wrong
- A hook or check fails: the commit was not created. Fix the cause and commit
  again. If commitlint rejects the message, fix the rule it names in brackets, such
  as `[subject-case]`. Never skip a hook with `--no-verify` or `HUSKY=0`.
- A mistake in the last commit that was never pushed: fix it with
  `git commit --amend`.
- A mistake in a commit that was already pushed: do not rewrite the history.
  Suggest a new commit or `git revert`, and let the user decide. If the revert
  would remove files, ask for authorization first.
- `git restore --staged` fails with `could not resolve HEAD`: the repository has no
  commits yet. Unstage the new file with `git rm --cached <path>`, which keeps it on
  the computer.

## 3. Merges and pull requests
Before creating a branch, pushing, merging, or opening a pull request, read the
`workflow` skill and follow it. Being able to commit does not mean you have
permission to push or merge.

## After finishing
Tell the user what was configured, which commits were created (short hash and
first line), what was left uncommitted, and how to undo it.
