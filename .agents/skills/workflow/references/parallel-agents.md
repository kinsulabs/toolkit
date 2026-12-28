# Several agents at the same time
Only the user opens more agents, each one in its own window or conversation. **Do not start them yourself,** and do not
divide your task between subagents. A subagent is only for research, as `AGENTS.md` says.

When the user has several agents, they work like a team where each person has their own task:
- One agent, one task, one branch, and one folder. Split the work so that two agents do
  not edit the same files. If one task needs another, do them in order.
- Use the worktree feature of your harness if it has one. If not, run
  `git worktree add .worktrees/<name> -b <branch> development`. The folder that holds the
  worktrees must be in `.gitignore`.
- Check that the worktree starts from `development`, because some harnesses use another branch. If it does not, and it has no
  work yet, create the branch again from `development`.
- Every worktree shares the same local services, such as the database. Before you start, change,
  or stop one, read the `docker` skill.
- Install the dependencies in each new folder. Without them, the commit check does not
  run.
- Each agent needs its goal, the files it can change, and how to check the result. If the user asks you to divide the work,
  write that for each one, so they can paste it in each conversation.
- Each agent audits its own change before the user tries it, as `final-audit` says.
- Merge the pull requests one at a time, and update the others after each one. If the files of
  `docs/` with the progress or the decisions collide, follow section 7 of `tracking`.

## One application server for the same code
- Before you start the server of the application, check if there is one already running and which
  folder it uses. If it shows the code you need, use it.
- Start another one only so the user can see the changes of a different worktree. Use another port, set only
  in the command that starts it, and tell the user the address and the branch it shows.
- The servers that you started for the user stay on until they say "clean project". Then follow `references/cleanup.md` of
  `final-audit`.
- Before you remove a worktree, stop its server and delete the temporary services you created for
  it.

## One copy of each configuration file
The main folder of the project has the only real copy. `git worktree list` shows it in the
first line.

**`.gitignore`:** do nothing. It is in Git, so every worktree already has the same version.
Never replace it with a link: Git does not follow it, and the secrets would stop being
ignored.

**`.env` files:** they are not in Git, so a new worktree does not have them. Link them to the
real ones. Never copy them, and do not create a `.worktreeinclude` file for them, because it
makes copies.
1. In the main folder, list them without opening them, and skip the ones inside a worktree:
   `git ls-files --others --ignored --exclude-standard -- .env ".env.*" "**/.env" "**/.env.*" ":!node_modules/**" ":!**/node_modules/**"`
2. In the worktree, create one link for each file, in the same place:

   | System | Command |
   |---|---|
   | macOS, Linux, and WSL | `ln -s "<main folder>/.env" .env` |
   | Windows, from any terminal | `cmd /c mklink ".env" "<main folder>\.env"`. Do not use `ln -s` in Git Bash, because it can make a copy |

3. Check that it is a link with `ls -l .env`, or `(Get-Item .env -Force).LinkType` in
   PowerShell. Then check that `git status --short` does not show it.

If Windows answers that you do not have enough privileges, ask the user to choose:
- Turn on Developer Mode in Windows, and try again (recommended).
- Use a hard link: `cmd /c mklink /H ".env" "<main folder>\.env"`. It needs no permission, but
  some editors break it when they save, and then the two files are different.

Remember:
- A change in a linked `.env` changes it for every worktree. Follow the `secrets` skill: its
  script can add new variables without asking, but changing or deleting one needs a yes. If a
  worktree needs a different value that is not secret, such as another port, set it only in the
  command that starts the program.
- Remove a worktree only after its merge, when the user says "clean project", with the checks of
  `references/cleanup.md` of `final-audit`.
  `git worktree remove <folder>` deletes the link, not the real file. But if the worktree has a real `.env`, Git deletes it
  without a warning, so tell the user before.
