# Prerequisites

What the computer and the project need before the work starts. The AI agent reads this
file, runs the checks, and marks each item. The user does not need to edit it.

The checks and steps of each part are in the `setup/` folder. Open only the file of the
part you are working on.

## Rules for the agent
1. For each item without a mark, run its check. If it passes, change `[ ]` to `[x]` right
   away. If it fails, leave it empty and propose the fix.
2. Marking does not need approval. Fixing does: show everything that is missing in one
   list, with the changes and commits you will make, and ask once.
3. Change only what fails, then check again. Never redo a part that already works.
4. Mark only what you checked yourself. If something is not possible, such as a protection
   that the user's plan does not include, tell the user, mark it, and write the reason next
   to it, so that nobody proposes it again. Do the same if the user decides not to make a
   change, such as a global setting. The commitlint item is different: mark it only when it
   works.
5. A mark never replaces the quick check in the `git` skill. The computer marks can come
   from another person's computer, so if one fails here, fix it and leave the mark. If a
   project item fails, remove its mark until it works again.
6. Before changing anything, read the current official page linked in that part, in
   English, because commands change. If you cannot open it, use `--help` and say that you
   could not check.
7. Include the marks in the setup commit. If `development` already exists, send them in a
   `chore/` branch with a pull request, as the `workflow` skill says. If there is no setup
   commit, leave them uncommitted and say so in your summary.

## Checklist

### Computer
Steps: `setup/computer.md`
- [ ] Git 2.36 or later
- [ ] Git identity (name and email)
- [ ] Line endings and default branch
- [ ] GitHub CLI logged in
- [ ] SSH access to GitHub
- [ ] Node.js 22.12 or later

### Project
Steps: `setup/project.md`
- [ ] Git repository with `main` as the main branch
- [ ] `.gitignore` at the root
- [ ] `.gitattributes` sets the line endings
- [ ] commitlint rejects a wrong commit message

### GitHub
Only when the project is on GitHub and the project setup is done.
Steps: `setup/github.md`, and `setup/tasks.md` for the task tool
- [ ] Approvals
- [ ] The long-lived branches exist
- [ ] Repository settings
- [ ] Branch protections
- [ ] Task tool connected

### Stack
Empty on purpose. The agent adds the items here when the user chooses a stack. The stack
itself is in `PROJECT.md`.
Steps: `setup/stack.md`
