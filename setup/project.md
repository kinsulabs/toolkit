# Project

Follow "Rules for the checklist" in `ONBOARDING.md`, and mark its items.

This part is the same for every project, with any stack.

A project created from the KinsuLabs toolkit already has `.gitignore`,
`.gitattributes`, and the commitlint configuration. Usually only the dependencies are
missing: propose `npm ci`, which also activates the commit hook, and then run the
checks. Use the sections below only for what is still missing.

Official pages:
- Start a repository: https://git-scm.com/docs/git-init
- Line endings: https://docs.github.com/en/get-started/git-basics/configuring-git-to-handle-line-endings
- Ignored files: https://docs.github.com/en/get-started/git-basics/ignoring-files
- commitlint: https://commitlint.js.org/guides/local-setup
- Husky: https://typicode.github.io/husky/get-started.html

## No repository yet
`git rev-parse --show-toplevel` tells you which case it is:

| Result | What it means | What to do |
|---|---|---|
| `not a git repository` | The project does not use Git yet | Follow the steps below |
| A folder above the project | The project is inside another repository, sometimes by accident, such as one in the user's home folder | Stop, show the path, and ask. It is normal in a monorepo. Never delete a `.git` folder yourself |

The order matters. `.gitignore` must exist before the first commit, or secrets and
dependencies enter the history. Husky needs the repository, and without one it
finishes without an error but does not activate the hook.

1. Ask the user whether the project is already on GitHub. If it is, cloning it is
   the right step, not creating a new repository. Stop and let them decide.
2. Confirm the folder with the user, then run `git init -b main`.
3. Create `.gitignore` and `.gitattributes`, following the sections below.
4. Preview the first commit with `git add --dry-run .` and look for secrets,
   dependencies, and generated files. Fix `.gitignore` until the list is clean.
5. Stage with `git add .`. This first commit is the only one where it is allowed,
   because you have just reviewed the complete list.
6. Commit it as `chore: add initial project files`.
7. Set up commitlint, following the section below.

Do not create a repository on GitHub or push unless the user asks for it.

## Line endings and whitespace in the project
Global settings only affect one computer. A `.gitattributes` file applies the same
rules to the whole team and takes priority over `core.autocrlf`.
- If the project has no `.gitattributes`, propose this one at the root:
  ```
  * text=auto eol=lf
  *.bat text eol=crlf
  *.cmd text eol=crlf
  ```
  It keeps LF on every system, so shell scripts work and formatters such as
  Prettier do not report false changes on Windows.
- If the project already has one, follow it.
- If files are already saved with CRLF, `git add --renormalize .` corrects them.
  It can change many files, so ask first, start from a clean working tree, and
  make it a separate `chore` commit. Files already on a Windows computer may keep
  CRLF until the user clones the repository again.
- Git does not convert tabs or indentation. Follow the project's formatter or
  `.editorconfig`. If it has neither, suggest one, but do not reformat existing
  files.

## .gitignore
`.gitignore` lists the files Git must not upload. The project has only one, at the root. If a
tool creates another one in a subfolder, propose moving its lines to the root with the path of
that folder, and then removing it. Leave the ones that a tool generates inside an ignored
folder, such as `.husky/_/`.
1. If the user has not chosen a stack yet, start with these lines, which fit any project:
   ```
   # Secrets
   .env
   .env.*
   !.env.example
   *.pem
   *.key

   # Dependencies
   node_modules/

   # Logs
   *.log

   # Temporary files of the agent
   TEMP_*

   # Worktrees
   .worktrees/
   .claude/worktrees/

   # System files
   .DS_Store
   Thumbs.db
   ```
2. Once there is a stack, add the lines it needs. See `setup/stack.md`.
3. Propose only the missing lines, and keep the ones the user already has. Commit them as
   a separate `chore`.
4. Check it with `git check-ignore --no-index -v <path>`, using real paths from the
   project.

Do not ignore files the team needs, such as lockfiles, migrations, `.gitattributes`, or
an `.env.example` without real values.

`.gitignore` does not affect files that are already in Git. Find them with
`git ls-files --cached --ignored --exclude-standard`. Show the user the list and
ask for authorization to take them out with `git rm --cached <path>`. It keeps the
file on their computer, but deletes it for teammates when they pull. If a file
contains secrets, tell them to replace those secrets, because they remain in the
history.

## commitlint
commitlint checks every commit message, and Husky runs it through the `commit-msg`
hook before Git creates the commit. Every project must have this check.

Check: `git hook run commit-msg -- package.json`. It passes only if commitlint
rejects the file and names a rule, such as `[type-empty]`. A missing hook also
returns an error, so read the output. If it fails, find out which part is missing:
- The configuration: a `commitlint.config.*` file, a `.commitlintrc*` file, or a
  `commitlint` key in `package.json`.
- The hook: `.husky/commit-msg` exists, and `git config --get core.hooksPath` returns
  `.husky/_`. Both can look right in a new worktree where the hook does not run,
  because the `.husky/_` folder is not in Git. Installing the dependencies creates it.

Before you start:
- commitlint needs Node.js 22.12 or later. If it is missing or older, read "Node.js" in
  `setup/computer.md`.
- The commands below use npm. Use the equivalent for the project's package manager.
- If the project already runs hooks with another tool, such as Lefthook or
  pre-commit, add commitlint there instead of installing Husky.
- If the project has no `package.json`, ask the user before adding Node.js tools. They
  only check the commit messages and do not decide the stack.

Setup:
1. Add `node_modules/` to `.gitignore` if it is missing. Then run
   `npm install --save-dev @commitlint/cli @commitlint/config-conventional husky`
2. Create `commitlint.config.mjs` at the root. If there is already a configuration,
   add only the missing rules to it:
   ```js
   export default {
     extends: ['@commitlint/config-conventional'],
     rules: {
       'header-max-length': [2, 'always', 72],
     },
   };
   ```
3. Add `husky` to the `prepare` script in `package.json`. If the script already
   does something, keep it and add `&& husky`. Then run `npm run prepare`. Do not
   use `husky init`, because it also creates a `pre-commit` hook that runs
   `npm test` and blocks commits in projects without tests.
4. Create `.husky/commit-msg` with this line:
   `npx --no -- commitlint --edit "$1"`
5. Run the check again, and confirm that a correct message passes:
   `echo "fix: test message" | npx --no -- commitlint`
6. Commit everything as a separate `chore`.

Git does not copy active hooks when someone clones the repository. Each person
activates them by installing the project's dependencies. The same happens in every new
worktree. Until then, Git accepts any message without a warning. If a server installs only
production dependencies and fails with `husky: not found`, propose changing the
script to `husky || true`.
