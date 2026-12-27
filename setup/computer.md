# Computer

Follow "Rules for the checklist" in `ONBOARDING.md`, and mark its items.

This part changes things outside the project: installed programs, the global Git
configuration, `~/.ssh`, and the user's GitHub account.

Official pages:
- Git identity: https://docs.github.com/en/get-started/git-basics/set-up-git
- Git settings: https://git-scm.com/docs/git-config
- SSH: https://docs.github.com/en/authentication/connecting-to-github-with-ssh
- GitHub CLI: https://cli.github.com/manual/
- Node.js: https://nodejs.org/en/download

## Operating system
Detect it before anything else, because the steps below depend on it. Do not ask
the user if you can check it yourself.

| Result of `uname -s` | System |
|---|---|
| `Darwin` | macOS |
| `Linux` | Linux, or WSL if `uname -r` contains `microsoft` |
| Starts with `MINGW`, `MSYS`, or `CYGWIN` | Windows, in a Unix-style shell such as Git Bash |
| Command not found, in PowerShell or CMD | Windows |

- Configure the Git that runs the project. Git on Windows and Git inside WSL have
  separate settings.
- In a container, settings made by hand are lost when it is recreated. Propose
  adding them to its configuration instead.

## Git and identity
- Check: `git --version`, `git config --get user.name`, and
  `git config --get user.email`.
- If the name or email is missing, ask the user for it. Never invent one, and
  never use your own name or a placeholder.
- The email must be linked to the user's GitHub account, or the commits will
  not be attributed to them. If they want to keep it private, suggest the
  `noreply` address from their GitHub email settings.
- Use `git config --global` by default. Use the repository configuration
  (without `--global`) if they need a different identity for this project.
- Ask before replacing an identity that already exists.

## Git settings
Read each value first with `git config --show-scope --get <key>`. Skip the ones
that are already right, and ask before replacing a different value the user
already has. Never print the whole configuration, because it can contain tokens.

Set the line endings for the user's system:

| System | Command |
|---|---|
| Windows | `git config --global core.autocrlf true` |
| macOS, Linux, and WSL | `git config --global core.autocrlf input` |

Set the default branch: `git config --global init.defaultBranch main`
- The main branch is always called `main`. This is a rule of the `git` skill, not a
  GitHub or Git default, so do not change it even if their documentation or
  defaults use another name. The `workflow` skill also uses `development`, which can be
  the default branch on GitHub. `main` still holds the published version.
- If an existing repository uses another name, such as `master`, tell the user
  and ask before renaming it, because it affects everyone who uses it.

Then propose these settings, which are the same on every system:

| Command | Why |
|---|---|
| `git config --global push.autoSetupRemote true` | The first push of a branch links it to GitHub |
| `git config --global fetch.prune true` | Removes local references to branches already deleted on GitHub |
| `git config --global merge.conflictStyle zdiff3` | Conflicts also show the original code. Needs Git 2.35 or later |
| `git config --global diff.algorithm histogram` | Diffs are often easier to read |

Only when it applies:
- Windows: if Git fails with `Filename too long`, propose
  `git config --global core.longpaths true`. Do not set it by default, because
  some Windows programs do not support long paths.
- WSL: keep the project in the Linux file system (`/home/...`), not in
  `/mnt/c/...`. Do not use the same folder from both Windows and WSL.

Leave `core.ignoreCase`, `core.fileMode`, and `core.precomposeUnicode` alone. Git
sets them when it creates or clones a repository. How to pull, merge, or rebase
belongs to the `workflow` skill.

## GitHub CLI
- Check: `gh --version` and `gh auth status --hostname github.com`.
- If there is no session, the user logs in from their own terminal:
  `gh auth login --hostname github.com --git-protocol ssh --web --skip-ssh-key`
- If there is a session, check that `gh config get git_protocol --host github.com`
  returns `ssh`. If not, run
  `gh config set git_protocol ssh --host github.com`.
- Never run `gh auth token` or `gh auth status --show-token`, because they print
  the token.

## SSH access
Check: `ssh -T -o BatchMode=yes git@github.com`. `BatchMode` stops the command
from waiting for an answer you cannot type. Read the message and ignore the exit
code, because GitHub returns 1 even when it works.

| Result | What it means | What to do |
|---|---|---|
| `successfully authenticated` | Access works | Check that the username matches `gh api user --jq .login` |
| `Host key verification failed` | GitHub is not a known host yet, or its key does not match | The user runs `ssh -T git@github.com` and accepts only if the fingerprint matches the one GitHub publishes. If SSH warns that the key changed, stop and tell the user |
| `Permission denied (publickey)` | The key is missing, locked, or not on GitHub | Follow the steps below |
| Timeout or connection refused | Port 22 may be blocked | Try `ssh -T -p 443 git@ssh.github.com` and follow the GitHub page on SSH over the HTTPS port |

To fix `Permission denied`, first ask for permission to use `~/.ssh`, because it is outside
the project. Say that you will list its files and may need to change `~/.ssh/config`. Then:
1. List the file names in `~/.ssh`. Never open, print, copy, or upload a private
   key. Only the `.pub` file can be shared.
2. If there is a key of a type GitHub supports, reuse it. Do not replace an
   existing key unless the user asks.
3. If there is none, the user creates one in their own terminal, so they can type
   the passphrase themselves. Use the command GitHub currently recommends. In
   December 2026 it is:
   `ssh-keygen -t ecdsa -b 384 -C "user@example.com"`
   Never overwrite a key file. If the name is taken, choose another one and set
   it as `IdentityFile` in `~/.ssh/config`.
4. Load the key into the SSH agent, following GitHub's steps for the user's
   operating system. On Windows, check that Git uses the same OpenSSH program as
   the agent. WSL has its own `~/.ssh`, separate from Windows.
5. Upload the public key, using a title that identifies the computer. The first
   command opens the browser so the user can grant the permission:
   ```
   gh auth refresh --hostname github.com --scopes admin:public_key
   gh ssh-key add ~/.ssh/id_ecdsa.pub --title "Work laptop"
   ```
6. Run the check again.

If the project's remote uses HTTPS (`git remote -v`), offer to change it:
`git remote set-url origin git@github.com:OWNER/REPO.git`

## Node.js
Check: `node --version` returns 22.12 or later. If `PROJECT.md` already has a stack, the version
must also meet what its technologies need.

commitlint and Husky need it to check the commit messages. It does not decide the stack of
the project. If the installed version meets the requirements, do not change it. If it is
missing or does not meet them, propose the current LTS version, as long as it meets them. Follow
the `terminal` skill to ask and install it. If the user already manages several
versions with a tool, such as `nvm` or `fnm`, use that tool.

Check also: `npm --version` returns 11.10 or later. The `.npmrc` of the project needs it to wait 7 days before
using a new version of a package, and older versions ignore it without a warning. Node.js 24.14.1 or later already
includes it. With Node.js 22, propose `npm install --global npm@11`, or the current LTS version of Node.js. If the
project uses another package manager, this check does not apply.
