# Cleanup

**First look, then show, then close.** List everything, and separate it:

| Situation | What to do |
|---|---|
| You started or created it in this task, and it has nothing to lose | Close it, and say it at the end |
| Another task, another agent, the user, or you are not sure | Show it, and wait for a yes |
| It has work that is not saved | Never close it. Say what would be lost, and propose how to save it |

## 1. Servers and processes
1. Look at the processes that you started, with the list of your tool. Then look at the ports of the project:

   | System | See the port | See what it is |
   |---|---|---|
   | macOS and Linux | `lsof -nP -iTCP:3000 -sTCP:LISTEN` | `ps -o pid,ppid,lstart,command -p <PID>` |
   | Windows, PowerShell | `Get-NetTCPConnection -State Listen -LocalPort 3000` | `Get-CimInstance Win32_Process -Filter "ProcessId = <PID>" \| Select-Object ProcessId, ParentProcessId, CreationDate, CommandLine` |

   On macOS and Linux, `lsof -a -p <PID> -d cwd` shows its folder. Do not show a password or a key that appears in a command.
2. It is yours only if the folder or the command is the one that you started. An occupied port does not prove it.
3. Stop it with your tool. If you cannot, use only its number: `kill <PID>`, or `Stop-Process -Id <PID>`.
4. **Never close by name,** such as `pkill node`, `killall node`, or `taskkill /IM node.exe`. It closes the servers of other
   projects, and even the agent.
5. Look at the port again. A server can leave a child process working.
6. The permanent containers and databases stay on. The `docker` skill says what to do with the temporary ones.

## 2. Temporary files
Look at `git status --short --ignored` for what you created only to work: scripts to try something, screenshots, logs, and
the text of the pull request. Delete only those, by their exact name. The tests of the project are not temporary. Never
use `git clean`.

## 3. Worktrees
Run `git worktree list` and check each one. If your tool created it, use your tool to remove it.

**`git worktree remove` does not protect everything.** It stops when there are changes or new files, but it deletes the
ignored files without a warning, such as a real `.env` or a local database.

Remove one only when all of this is true:
1. `git -C <folder> status --short` shows nothing.
2. `git -C <folder> status --short --ignored` shows only what can be created again, such as `node_modules/` or `.next/`, and
   the links to `.env`. Check that they are links, as `references/parallel-agents.md` of `workflow` says.
3. `git -C <folder> branch --show-current` answers a name. If it is empty, its commits have no branch and can be lost.
4. The pull request was merged with your last commit: `gh pr view <branch> --json state,headRefOid` says `MERGED`, and
   `headRefOid` is the same as `git -C <folder> rev-parse HEAD`. `git branch --merged` does not work here, because the
   merge joins the commits in a new one. Without GitHub, check that nobody made a commit after the one that you merged.
5. No server or program is using it.

Then, from the main folder, because you cannot remove the one you are in: `git worktree remove <folder>`. Never add `--force`. If Git refuses, show the reason. The branch
stays, as `workflow` says.

For worktrees whose folder no longer exists, see them first with `git worktree prune --dry-run --verbose`, and ask.

## 4. The result
Say it in one line: the servers in the closing of `tracking`, and the worktree after the merge. A project
without tests has no closing, so say both after the merge. Say also what stays open, and why. If something needs a yes, show this table:

| What | Where | Whose is it | What would be lost |
|---|---|---|---|
| Server, port 3001 | `.worktrees/reports` | Another task | Nothing, but someone can be using it |
| Worktree | `.worktrees/old-login` | Unknown | 3 files without a commit |

## Source
- https://git-scm.com/docs/git-worktree. The ignored files were checked with Git 2.43.
