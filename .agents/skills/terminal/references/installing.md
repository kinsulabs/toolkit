# Running packages and installing tools

## Running tools with npx
`npx` downloads a package and runs its code right away. Without a terminal to
answer in, it does not ask first. Treat `pnpm dlx`, `yarn dlx`, `bunx`, `uvx`, and
`pipx run` the same way.

If the project already lists the tool as a dependency, run that copy with
`npx --no -- <tool>`. Otherwise, check both points before you run anything:

1. **The command comes from the official page of the tool.** Open the tool's own
   website, documentation, or repository, and find the command there. A blog, a
   forum, a search result, or your own memory is not enough.
2. **The package matches that page.** Run
   `npm view <package> name version repository.url homepage maintainers`, and compare the
   exact name and the repository with the ones on the official page. The data in
   the registry is written by whoever published the package, so it proves nothing
   without the official page.

| Result | What to do |
|---|---|
| Both points are correct | It is safe to run. Tell the user which official page it comes from |
| One point fails, or you cannot check it | Stop. Do not run it. Give the user the report below and wait |

A safe package still needs authorization if the command does something listed in
section 2 of the `terminal` skill. If the official page names a version, use it. If not, write the version
you checked, as in `npx <package>@<version>`.

<example>
I stopped before running `npx create-exampel-app`, because it does not match the
official page.
- What I was going to do: create the project's base files
- Where I found the command: a blog post (https://blog.example.com/start)
- Official page: https://example.com/docs, which uses `create-example-app`
- Package in the registry: https://www.npmjs.com/package/create-exampel-app
- Repository: none listed
- Published by: `user123`. Version 1.0.2, last updated three days ago
- What does not match: the name has two letters swapped, and there is no repository
- Risk: it would run code from an unknown author on your computer
- What I suggest: `npx create-example-app@4.1.0`, from the official page
How do you want to continue?
</example>

## Installing tools
- Check whether the tool is already installed (`command -v <tool>`, or
  `Get-Command <tool>` in PowerShell).
- Never install anything without approval, including global packages. If several
  tools are missing, show them in one list and ask once.
- If a missing tool is the only reasonable way, stop and ask. If there is
  another way, continue with it and suggest the tool at the end.
- Verify the exact package name and publisher in the official docs, because
  lookalike packages are a common attack. AI models also invent package names that
  do not exist, and attackers can register them.
- Follow the official install method for the detected environment:
  - macOS: Homebrew (`brew`).
  - Windows, including Git Bash: `winget`, with `--exact` and the full ID.
  - Ubuntu or Debian: `apt`, adding the vendor's repository if the docs say so.
  - WSL: treat it as Linux and install inside the distribution. Tools
    installed on Windows are not installed in WSL.
  - Other Linux distributions: their own package manager.
  - Containers: propose a change to the Dockerfile, because anything installed
    by hand is lost when the container is recreated.
- Never send a script from the internet straight to a shell, as in
  `curl <url> | bash` or `irm <url> | iex`. Prefer a package manager. If the
  official docs offer only a script, ask to download it, read it, tell the user what
  it does, and run it only after they approve.
- Dependencies can run their own code while they install. To install what the
  project already uses, follow the lockfile, such as with `npm ci`. When you propose
  a new one, say whether it has an install script
  (`npm view <package> scripts`).
- **Wait 7 days before using a new version.** Most malicious versions are found in the first days. The
  `.npmrc` of the project does it with `min-release-age=7`, but only in npm 11.10 or later: older versions ignore
  it without a warning, so check `npm --version` first. If the project uses another manager, propose the
  same time in its configuration: `minimumReleaseAge` in pnpm (`10080`, in minutes) and in Bun (`604800`, in
  seconds), or `npmMinimalAgeGate` in Yarn.
  - npm reads the `.npmrc` that is next to the `package.json`. In a folder with its own `package.json`, outside a
    workspace, or with an installer that creates a new folder, check the date yourself with
    `npm view <package> time --json`.
  - `No matching version found ... with a date before` means that the version is too new. Use the previous one.
  - `npm ci` does not check the dates, because it installs exactly what the lockfile says. Review the changes of the
    lockfile before you accept them.
  - **Exception:** a correction of security that the official page announces. Show the notice and the exact version, and
    ask. Then use `npm install <package>@<version> --min-release-age-exclude=<package>`. If your npm does not have that
    option, or the error names another package that the new version needs, use `--min-release-age=0` only in that
    command. Never change the `.npmrc` for this.
- **Installation scripts need their own yes.** npm 12 blocks them, and npm 11 runs them and only warns. In npm 11, add a
  new dependency with `--ignore-scripts`. If `npm view <package>@<version> scripts` shows `preinstall`, `install`, or
  `postinstall`, tell the user what it does and ask. After the yes, run `npm install-scripts approve <package>` if
  your version has it, and `npm rebuild <package>`.
- If an installer asks for a choice the user did not specify, stop and ask.
- Afterwards, confirm it works with `<tool> --version`. The user may need to
  reopen the terminal.

Use this format to ask:
<example>
I need the GitHub CLI (`gh`) to open the pull request from here.
- What it is: GitHub's official command-line tool
- Made by: GitHub (https://cli.github.com)
- Why use it in the terminal: I can create the pull request, read the review
  comments, and check the tests without leaving the project
- Other options: the GitHub website works and needs no install, but you would
  have to do each step by hand and copy the results back to me
- Your environment: Windows with Git Bash
- Install: `winget install --exact --id GitHub.cli`
- Changes: installs one program on your system
- To remove it: `winget uninstall --exact --id GitHub.cli`
Should I install it, or would you rather do it yourself?
</example>
