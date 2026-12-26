# Stack

Follow the rules at the top of `ONBOARDING-PREREQUISITES.md`, and mark its checklist.

This project starts as a template, so nothing is decided here. Never choose a stack for
the user. When they choose one, or the project files already show it:
1. In the "Stack" table of `PROJECT.md`, add one row for each technology the user chose, with
   its version if they chose one. Under "Stack" in the checklist, add one item for each tool
   the project needs, with the command that checks it.
2. Get the official `.gitignore` template of each technology with
   `gh repo gitignore list` and `gh repo gitignore view <name>`, or from
   https://github.com/github/gitignore. Compare it with the current file and propose the
   missing lines for dependencies, build output, caches, and test reports.
3. Show the user the new items and lines, and ask for approval before installing or
   changing anything.
4. If the stack has a generator, such as `create-next-app`, it may refuse a folder that
   already has files, or overwrite them. Run it in a new subfolder without creating
   another Git repository, then propose how to move the result to the root:
   - Merge `package.json`, `.gitignore`, `README.md`, `AGENTS.md`, and `CLAUDE.md` instead
     of replacing them. Keep the `prepare` script and the commitlint and Husky
     dependencies.
   - Keep `.agents/`, `.claude/`, `.github/`, `.husky/`, `setup/`, `.gitattributes`,
     `commitlint.config.mjs`, `PROJECT.md`, and `ONBOARDING-PREREQUISITES.md`.
   - Install the dependencies again to update the lockfile, and repeat the commitlint
     check.
5. Repeat this whenever the project adds a new technology.
