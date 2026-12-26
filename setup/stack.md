# Stack

Follow "Rules for the checklist" in `ONBOARDING.md`, and mark its items.

This project starts as a template, so nothing is decided here. Never choose a stack for
the user.

## Choosing
Follow the `stack` skill, in `.agents/skills/stack/SKILL.md`. It asks the questions, recommends
an option for each part, and saves the answers in `PROJECT.md`. It installs nothing.

## Installing
Start only when the user asks to install or configure the stack. Choosing it is not asking
for that. Then:
1. Read the "Stack" table of `PROJECT.md`. If the part you need is not chosen, ask only
   about that part, as "Choosing" says. Under "Stack" in the checklist, add one item for each
   tool the project needs, with the command that checks it.
2. Choose the LTS version of each technology, as long as it meets the requirements of the
   project and works with the others. If it has no LTS version, use its latest stable one.
   Check it on its official page. If the project needs another version of Node.js, update the
   Node.js item of the checklist and `engines` in `package.json`.
3. Get the official `.gitignore` template of each technology with
   `gh repo gitignore list` and `gh repo gitignore view <name>`, or from
   https://github.com/github/gitignore. Compare it with the current file and propose the
   missing lines for dependencies, build output, caches, and test reports.
4. Show the user the new items and lines, and ask for approval before installing or
   changing anything.
5. If the stack has a generator, such as `create-next-app`, it may refuse a folder that
   already has files, or overwrite them. Run it in a new subfolder without creating
   another Git repository, then propose how to move the result to the root:
   - Merge `package.json`, `.gitignore`, `README.md`, `AGENTS.md`, and `CLAUDE.md` instead
     of replacing them. Keep the `prepare` script and the commitlint and Husky
     dependencies.
   - Keep `.agents/`, `.claude/`, `.github/`, `.husky/`, `docs/`, `setup/`, `.gitattributes`,
     `commitlint.config.mjs`, `PROJECT.md`, and `ONBOARDING.md`.
   - Install the dependencies again to update the lockfile, and repeat the commitlint
     check.
6. Update the "Status" line in `PROJECT.md` with what is already installed.
7. Repeat this whenever the project adds a new technology.
