# Cleanup

Only when the user says "clean project", or asks for the cleanup in other words. Do the five parts in this order.

**First look at everything, then close, then ask.** Separate what you find:

| Situation | What to do |
|---|---|
| It passes all the checks of its part | Close it or delete it now. The phrase was the yes |
| It belongs to a task that is not finished, to another agent, or to the user, or you are not sure | Show it, and wait for a yes |
| It has work that is not saved | Never close it. Say what would be lost, and propose how to save it |
| Pending documents, and code left over | Always ask first, as parts 4 and 5 say |

If a task is not merged yet, say so, and leave its worktree, its server, and its files as they are.

## 1. Servers and processes
1. Look at the processes that you started, with the list of your tool. Then look at the ports of the project:

   | System | See the port | See what it is |
   |---|---|---|
   | macOS and Linux | `lsof -nP -iTCP:3000 -sTCP:LISTEN` | `ps -o pid,ppid,lstart,command -p <PID>` |
   | Windows, PowerShell | `Get-NetTCPConnection -State Listen -LocalPort 3000` | `Get-CimInstance Win32_Process -Filter "ProcessId = <PID>" \| Select-Object ProcessId, ParentProcessId, CreationDate, CommandLine` |

   On macOS and Linux, `lsof -a -p <PID> -d cwd` shows its folder. Do not show a password or a key that appears in a command.
2. Close it without asking only if you started it in this conversation, or if it runs from a worktree that part 3 will remove.
   An occupied port does not prove whose it is.
3. Stop it with your tool. If you cannot, use only its number: `kill <PID>`, or `Stop-Process -Id <PID>`.
4. **Never close by name,** such as `pkill node`, `killall node`, or `taskkill /IM node.exe`. It closes the servers of other
   projects, and even the agent.
5. Look at the port again. A server can leave a child process working.
6. The permanent containers and databases stay on. The `docker` skill says what to do with the temporary ones.

## 2. Temporary files
Look at `git status --short --ignored` in the main folder and in each worktree of part 3.
- **Delete** the files that start with `TEMP_` and are not in Git, and the ones that you created in this conversation only to
  work: scripts to try something, screenshots, logs, and the text of the pull request. Delete each one by its exact name.
- **Ask** about any other file that looks temporary, such as a `notes.md` or a `test2.js` that nothing uses. In a new conversation you
  do not know who created it. If it is already in Git, it goes with part 5.
- The tests, the plans, and the records of the project are not temporary. Never use `git clean`.

## 3. Worktrees
Run `git worktree list` and check each one. If your tool created it, use your tool to remove it.

**`git worktree remove` does not protect everything.** It stops when there are changes or new files, but it deletes the
ignored files without a warning, such as a real `.env` or a local database.

Remove each one that meets all of this. If one point fails, leave it, and show it in the table:
1. `git -C <folder> status --short` shows nothing.
2. `git -C <folder> status --short --ignored` shows only what can be created again, such as `node_modules/` or `.next/`, and
   the links to `.env`. Check that they are links, as `references/parallel-agents.md` of `workflow` says.
3. `git -C <folder> branch --show-current` answers a name. If it is empty, its commits have no branch and can be lost.
4. The pull request was merged with your last commit: `gh pr view <branch> --json state,headRefOid` says `MERGED`, and
   `headRefOid` is the same as `git -C <folder> rev-parse HEAD`. `git branch --merged` does not work here, because the
   merge joins the commits in a new one. Without GitHub, check that nobody made a commit after the one that you merged.
5. No server or program is using it.

Then, from the main folder, because you cannot remove the one you are in: `git worktree remove <folder>`. Never add
`--force`. If Git refuses, show the reason. The branch stays, as `workflow` says.

For worktrees whose folder no longer exists, see them first with `git worktree prune --dry-run --verbose`, and ask.

## 4. Pending documents
Look at `docs/pending/PENDING_*.md`, and at any other `PENDING_` document. Read each one, and check what you can without changing
anything, such as a variable that already has a value or a domain that already answers. Never show a secret.

| It looks | What to do |
|---|---|
| Finished: all its steps are marked, or you checked that it works | Ask: "Did you finish `PENDING_email-domain.md`? If you did, I will delete it" |
| Not finished, or you cannot know | Leave it. Say in one line what is missing, and ask only if they already did it |

Delete only the ones that the user confirms, one by one. Before that, update what was waiting for it: the state of its decision, and
the plan. They are in Git, so the deletion goes in a commit: in the branch of part 5, or in its own branch if there is none.

## 5. Code left over
When something is deleted, the parts that used it can stay behind. **This part changes the product,** so first only read.

1. **Know what was deleted.** Compare with the last published version, or with the last 30 days if there is none:
   ```
   git fetch origin
   git diff --diff-filter=DR --name-status <last tag or commit> origin/development
   git log --oneline <last tag or commit>..origin/development
   ```
   Without GitHub, use `development` in place of `origin/development`. Files are only a part. Look also at the functions,
   routes, and options that disappeared from files that still exist.
   If the user asks for the complete project, look at everything.
2. **Search who was linked to it,** by its name, its route, and its text: imports, exports, components, types, links and menus,
   translations, styles, images, tests, invented data, scheduled jobs, variables in `.env.example`, packages, and documents. Use the
   linter, and a tool that finds unused code only if the project already has it.
3. **Separate the result:**

| What you found | Meaning |
|---|---|
| Something still uses what was deleted | It is an error, not a leftover. Say it first |
| Nothing uses it, and you proved it | Propose removing it |
| It could be used from outside or by a name built in the code: an API, a webhook, a job, a link in an email, a file that the framework loads by its name | To confirm. Do not propose removing it |

4. **Show the list and ask once:** what, where, what it was linked to, and how you know that nothing uses it. That list is the plan,
   and the yes covers it.
5. **With the yes, it is one task** of type maintenance in `tracking`, with its branch from `development`. Pass types, lint, and
   build, say what to try, and run the tests after the user confirms. It is merged as any other task. If the
   task that deleted it is not merged yet, do it in that same branch, without another task.

Never remove here a table, a field, or data: `database` says how. Never delete a value of `.env`: `secrets` says how. Only say
that they look unused.

## The result
One message. First what you closed and deleted, in one or two lines. Then, only if there is something to answer, one table and one
question:

| What | Where | Why I ask | What would be lost |
|---|---|---|---|
| Server, port 3001 | `.worktrees/reports` | The task is not merged | Nothing, but someone can be using it |
| Worktree | `.worktrees/old-login` | It has 3 files without a commit | Those 3 files |
| Pending document | `PENDING_email-domain.md` | Its steps are marked. Did you finish it? | The instructions |
| Code left over | `lib/coupons/format.ts` | Nothing uses it since the coupons were deleted | Nothing. Git keeps it |

If everything was clean, say it in one line.

## Source
- https://git-scm.com/docs/git-worktree. The ignored files were checked with Git 2.43.
