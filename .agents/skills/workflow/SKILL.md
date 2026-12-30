---
name: workflow
description: Defines how a change goes from a task to the main branch, including GitHub Issues, Jira, or Linear tasks, branch names, the development, staging, and main branches, pushes, pull requests, merges, urgent fixes, and several agents working at the same time. Use before starting a change, creating a task or a branch, pushing, opening or merging a pull request, moving changes to staging or main, or starting the server of the application.
license: MIT
compatibility: Requires Git 2.36 or later. Pull requests need GitHub CLI (gh). Creating tasks in Jira or Linear needs a connector.
metadata:
  author: KinsuLabs
  version: "2.10"
---

# Workflow rules

Goal: every change starts from a task, is built in its own branch, is reviewed in a pull
request, and moves through the environments in order.

```
task -> feat/12-password-reset -> development -> staging (if used) -> main
```

## Project settings
Read the "Workflow" table in `PROJECT.md`, at the root of the project. It says who approves
a change, which long-lived branches exist, where the tasks are, and what you can do
without asking.

If an answer is still `[TO FILL]`, or the file is missing, do not guess and do not fill it yourself. Until it has an
answer, ask before that step. To change an answer, use the `project-setup` skill.

## What always needs a clear yes
No setting can remove these. Show what will happen and wait for the user's answer:
- Merging a pull request, turning on automatic merge, or merging into a long-lived branch on
  the computer.
- Publishing a version or deploying. If merging into a branch deploys it, say so.
- Changing the repository settings or the branch protections.
- Deleting a branch or overwriting commits on the remote. The `git` skill explains how
  to ask.

A yes covers only what you showed. If it was the complete list of a setup, it covers that
list and nothing else. An approval from an AI reviewer does not count as a
human approval.

For a merge, the yes must come after the user sees the finished change. A request made
before that, such as "take it to `development`" or "finish it", lets you prepare everything,
but not merge. Show the change, ask, and wait for the answer.

## Related skills
| Topic | Skill | If you cannot find it |
|---|---|---|
| Plan mode, questions, text of the task, records, and the final message | `tracking` | Show a short plan and wait for a yes before writing code |
| Number of the version, list of changes, tag, and GitHub Release | `versions` | Ask the user which number to use before moving changes to `main` |
| Audit before the final message, and cleanup when the user says "clean project" | `final-audit` | Read the complete change once, and remove a worktree only if the user asks and it has no work |
| Commits, authorization to delete, Git and GitHub setup | `git` | One purpose per commit, and ask before anything that loses work |
| Running commands and installing tools | `terminal` | Ask before installing or changing anything |
| Language of tasks, branches, commits, and pull requests | `language` | Follow the language of the recent ones |

## 1. Branches

### Long-lived branches
| Branch | What it holds | It receives changes from |
|---|---|---|
| `development` | Finished work, joined together | Work branches |
| `staging`, only if the project uses it | What will be published next, for the final tests | `development` |
| `main` | What is published | `staging`, or `development` if there is no `staging` |

- **Every work branch starts from `development`, also when the project uses `staging`,** and its pull request goes back to
  `development`. `staging` and `main` only receive changes that already passed through it. The only exception is an
  urgent fix, as explained in `references/urgent-fixes.md`.
- Never commit or push directly to these branches. Changes enter only with a pull request.
  There are only two exceptions:
  - The initial setup. While `development` does not exist, the setup commits that the user
    approved go directly to `main`. `setup/github.md` explains the first upload.
  - A project without a repository on GitHub. Changes enter with a merge on the computer that
    the user approved, as explained in `references/without-github.md`.
- Never delete them, and never skip one. Only an urgent fix can skip one, as explained in
  `references/urgent-fixes.md`.
- If one is missing, read `setup/github.md`.

### Work branches
Name them `<type>/<task>-<short-description>`:

| Tasks in | Example |
|---|---|
| GitHub Issues | `feat/12-password-reset` |
| Linear | `fix/eng-123-date-filter` |
| Jira | `feat/ABC-123-password-reset`. Keep the key in capital letters, or Jira does not link it |
| No task tool | `chore/update-dependencies` |

- Type: the same six as the commits: `feat`, `fix`, `refactor`, `docs`, `test`, and
  `chore`. Choose it for the purpose of the whole branch.
- Description: two to five words that say what the branch is for, in lowercase, with
  letters, numbers, and single hyphens. A version keeps its dots, as in `chore/release-1.5.0`.
- One branch has one task. If the work has two purposes, propose two tasks.
- Never delete a work branch, and do not offer it, even after its merge. Delete one only
  if the user asks for it.

## 2. The task
Do this before you create the branch. Questions, work that changes no files, and the setup
of the project in `setup/` do not need a task. Neither does updating the toolkit or
preparing a version. Installing the stack does need one.

First, `tracking` prepares the plan with the user. Ask the question of step 1 there, with the
others, and create the task only after their yes.

1. **Ask first:** "Do you already have a task for this? If not, I can create it." If the
   user already gave you a number or a link, do not ask.
2. **If there is a task,** read it and tell the user if it does not match the request.
3. **If there is none,** look for an open task about the same thing, so you do not create
   it twice. Then create it with a title that says the result, not the steps, and the opening part
   of the plan as its text. If `tracking` says that it has no plan, such as a minimal change, write why it is needed, and how you will both
   know it is finished.
4. **Give the user the link,** and use its number or key in the branch.

| Tasks in | How to read and create them | If you cannot |
|---|---|---|
| GitHub Issues | `gh issue view <number>`, `gh issue list --search "<words>"`, and `gh issue create --title "<title>" --body-file <file>` | Read "GitHub CLI" in `setup/computer.md` |
| Jira or Linear | The connector (MCP server) or the official tool that is already connected | Give the user the title and text ready to paste, and ask for the key. Never ask for a token in the chat |

If the user prefers to work without a task this time, continue and use a branch name
without a number.

### States of the task
| Where the change is | State of the task |
|---|---|
| Work branch | In progress |
| `development`, and `staging` if it is used | In review |
| `main` | Finished and closed |

1. **In the pull request of the work branch,** add a last line with the task. It stays in
   the commit, so later you can know which tasks go to `main`:

   | Tasks in | Last lines of the description |
   |---|---|
   | GitHub Issues | `Task: #12` |
   | Jira | `Task: ABC-123` |
   | Linear | `Task: ENG-123`, and before it `Fixes ENG-123` |

2. **With GitHub Issues, never write** `Closes`, `Fixes`, or `Resolves` before the number, in
   a commit or in a pull request. `development` is the default branch, so GitHub would close
   the task too early.
3. **After each merge, check the state of the tasks.** The automations in `setup/tasks.md`
   should move them. If one did not move, do it with the tool you have and
   tell the user which part is missing:
   - GitHub Issues in review: `gh issue edit 12 --add-label "in review"`.
   - GitHub Issues in `main`: `gh issue close 12 --reason completed`, then
     `gh issue edit 12 --remove-label "in review"`.
   - Jira or Linear: change the state with the connector, or ask the user to do it.

If a task needs several branches, propose dividing it into smaller tasks, one for each.

## 3. Building the change
1. Run `git status --short --branch`. If there is work that is not yours, do not move it,
   save it, or discard it. Tell the user and ask.
2. Update the starting branch, which is `development` even if you are now in `staging` or `main`:
   `git switch development`, then `git pull --ff-only`. Skip the pull if the project has no remote.
   If Git says that the branches diverged, stop and tell the user.
3. Create the branch: `git switch -c <name>`.
4. Create the plan file as `tracking` says. Then work and commit with the `git` skill, one stage at a time: `tracking` says when to
   stop and wait for a yes.
5. Keep it small. About 100 changed lines are easy to review, and 1,000 are usually too
   many. If it grows, propose splitting the task. Put a large refactor in its own branch.
6. Finish soon, ideally within a day. To update a long branch, run `git fetch`, then:
   - Never pushed: `git rebase origin/development`.
   - Already pushed: `git merge origin/development`. A rebase would force you to overwrite
     the remote.

In a conflict, understand both sides before you choose. If you cannot tell which one is
right, stop and ask. Then run the project's checks again. If the user has not confirmed the work yet, leave
out the tests, as `tracking` says.

## 4. Push and pull request
If the project has no repository on GitHub, do not follow this section. Follow
`references/without-github.md`.

Before you start, finish section 7 of `tracking` up to the records, in this same branch. If the project has
tests, that means that the user confirmed the work and the tests passed.

1. Confirm the branch with `git branch --show-current`, and check that its name follows
   the format.
2. Run lint, types, and build, if the project has them, when something changed since the last time. Do not
   push work that fails, unless the user asks to share it unfinished. In that case, use `--draft` in step
   7, and do not run the tests. GitHub Free and Pro do not have drafts in private repositories: there, push the
   branch and leave the pull request for when the work is finished.
3. Read your complete change: `git diff origin/development...HEAD`.
4. Push: `git push -u origin <branch>`.
5. Write the title in the commit format of the `git` skill, because it becomes the commit
   in `development`.
6. Write the description. Use the project's template if there is one. If not, explain
   what changes and why, how you checked it with the real result, what you did not test,
   and any risk. Add the lines of the task from section 2.
7. Save the description in a new file inside the project, without adding it to Git, and
   create the pull request. Then delete the file:
   `gh pr create --base development --title "<title>" --body-file <file>`
   Add `--draft` if it is not ready for review.
8. If someone else must approve, ask for their review:
   `gh pr edit <number> --add-reviewer <username or organization/team>`. GitHub already asks
   the people in `CODEOWNERS`.
9. Check the automatic tests with `gh pr checks`. If one fails, read its log and follow the table of
   section 7 of `tracking`. Never disable a test to make it pass, and never start the check again only to see if it passes now.
10. Answer each review comment with a change or with a reason. If a comment asks for
   something outside the task, ask the user.

If the project has lint, tests, or build, but no `.github/workflows/checks.yml`, read
`references/automatic-checks.md`, and propose it once, as another task.

## 5. Merging and moving between environments
Merge only when all of this is true:
- The checks pass on the last commit, and there are no conflicts.
- The people in "Who approves a change", in `PROJECT.md`, approved the last version. Check it with
  `gh pr view <number> --json reviews,reviewDecision`, even if GitHub does not require it.
- No comment is waiting for an answer.
- You showed the user the finished change, with the link to the pull request and a summary,
  and they said yes to this merge after that.

| From | To | Command | Why |
|---|---|---|---|
| Work branch | `development` | `gh pr merge <number> --squash` | One task becomes one commit, which is easy to read and to undo |
| `development` | `staging` or `main` | `gh pr merge <number> --merge` | Both branches keep the same commits. A squash here creates repeated conflicts |
| `staging` | `main` | `gh pr merge <number> --merge` | The same reason |
| Urgent `fix/` branch | `main` | `gh pr merge <number> --squash` | One correction becomes one commit |
| `chore/sync-main`, after an urgent fix | `development` | `gh pr merge <number> --merge` | A squash would lose the connection with `main` and repeat the conflicts |

- Never add `--delete-branch`.
- After the merge of a work branch, its worktree stays until the user says "clean project". The branch always stays.
- Do not keep working on a branch that was squashed. Start a new one.
- Move changes to the next environment only when the user asks. Read
  `references/environments.md` first.

## 6. Other situations
Read the file only when it applies. Each one is in the folder of this skill:

| When | Read |
|---|---|
| Changes move to `staging` or `main` | `references/environments.md` |
| Something published is broken and cannot wait for `development` | `references/urgent-fixes.md` |
| The user has several agents working at the same time, you use a worktree, or you will start the server of the application | `references/parallel-agents.md` |
| The project has no repository on GitHub | `references/without-github.md` |
| You create or change the automatic checks of GitHub, or they are slow or expensive | `references/automatic-checks.md` |

## After finishing
Send the closing of `tracking`, or its final message if the project has no tests. It includes the task, the
branch, the link to the pull request, the result of the checks, and what is waiting for their decision.
