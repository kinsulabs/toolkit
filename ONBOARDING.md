# Onboarding

The first setup of this project, in four parts. The AI agent reads this file, finds the part
that is missing, and continues from there. The user does not need to edit it.

It runs once. The "Onboarding" box in `AGENTS.md` says if it is finished.

## Parts
- [ ] **1. Project.** What the user is building, the languages, and the way of working.
  Follow `.agents/skills/project-setup/SKILL.md`.
- [ ] **2. Stack.** The technologies. First ask: "Do you want to choose them now, or later?"
  If they say now, follow `.agents/skills/stack/SKILL.md`.
- [ ] **3. Computer and project.** What must be installed and configured. Follow the
  "Computer" and "Project" items of the checklist below.
- [ ] **4. GitHub.** Approvals, branches, and protections. Follow the "GitHub" items of the
  checklist below.

## How to follow it
1. **Keep the user's request.** If they asked for something else, say that you will do it right
   after the setup.
2. **Start at the first part without a mark.** If some of its answers are already saved, ask
   only for the missing ones.
3. **Do one part at a time, in order.** Say in one line which part comes next and what it is
   for.
4. **Mark a part:** change `[ ]` to `[x]`. A part never stays open because of something that
   cannot be solved now:

   | Case | Write at the end of the part |
   |---|---|
   | It is finished | Nothing |
   | The user leaves it for later | `Left for later on <date>.` |
   | Something is missing and cannot be solved now | `Waiting for: <what>.` Leave its checklist items empty. For example: a repository on GitHub, the workflow answers, an administrator of the repository, or commitlint because the user declined it |

5. **If the user does not want to answer,** offer only once to leave everything that is missing
   for later. If they accept, mark the remaining parts that way. Do not insist.
6. **Propose the setup commit** at the end of part 3, when Git works. It includes the answers,
   the marks, and the files that the setup created. The `workflow` skill says which branch it
   goes to. Before it, look at part 4: if it can only wait, mark it and the "Onboarding" box
   too, so one commit includes everything. If part 3 was left for later, do not propose the
   commit, and say that the files are not saved in Git yet.
7. **Mark the "Onboarding" box in `AGENTS.md`** when the four parts have a mark.
8. **Close, only once,** with the summary of the project. Follow
   `.agents/skills/project-summary/SKILL.md`. It shows what is ready, the stack, the estimated
   cost, and what was left for later or is waiting. If there is no commit yet, tell them
   that their team needs one with these files to receive the same setup. After the summary, tell them if there are
   tools that this project does not use, as `.agents/skills/terminal/references/unused-tools.md` says.
9. **Continue with the user's request.** If they had none, stop here. Do not propose a module or
   start the installation by yourself.

| Situation | What to do |
|---|---|
| The conversation ends in the middle | Leave the empty boxes as they are. The next one continues there |
| The user says "continue the onboarding", in any language | Show the parts that are not finished, with their notes, and ask which one to continue. If there is only one, start it |
| The user asks to continue or repeat a part | Open only that part, even if it has a mark. When it is finished, remove its note |
| You cannot ask questions, such as in an automatic review or as a subagent | Do not run it and do not mark anything. Continue with your task |

## Rules for the checklist
The steps of each group are in the `setup/` folder. Open only the file you need.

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
   `chore/` branch, as the `workflow` skill says: with a pull request, or with a merge on the
   computer if the project has no repository on GitHub. If there is no setup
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
- [ ] npm 11.10 or later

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
Empty on purpose. The stack itself is in `PROJECT.md`. The `stack-install` skill adds the items
here only when the user asks to install it, not when they choose it. It adds the base, and
another part only when the user asks for that one.
Steps: `.agents/skills/stack-install/SKILL.md`
