# Project instructions

- [ ] **Project setup.** If this box has an X, the setup is done: skip this line and never ask the setup questions again, unless the user requests it. If it is empty, read `.agents/skills/project-setup/SKILL.md` and follow it before you do anything else.

## Project decisions
Read `PROJECT.md` before a task. It has the languages, the workflow, and the stack of this
project. Follow it, and do not repeat its answers in other files.

## Skills
Before a task, read the complete `SKILL.md` of each skill that applies. Do not work from
memory. Open its `references/` files only when that file says so.

| Read it before | File |
|---|---|
| Running commands, installing tools, or creating scripts | `.agents/skills/terminal/SKILL.md` |
| Using Git, making commits, or checking the Git setup | `.agents/skills/git/SKILL.md` |
| Starting a change, or using tasks, branches, pushes, pull requests, or merges | `.agents/skills/workflow/SKILL.md` |
| Writing code, comments, commits, documentation, or product text | `.agents/skills/language/SKILL.md` |
| Changing the language or workflow settings, only when the user asks | `.agents/skills/project-setup/SKILL.md` |

## General rules
- Reply in the language the user is writing in.
- What the user says in the conversation wins over these files.
- When two skills disagree, stop and tell the user immediately. Show what each one says and
  in which file, and propose how to fix it. Do not choose one yourself, and do not continue
  until the user decides and the contradiction is fixed in the files. An exception that a file
  explains clearly is not a contradiction.
- An action that needs authorization in any skill always needs it.
