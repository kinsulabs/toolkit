# premium-skills

1. **Why does it exist?** It adds the paid skills of KinsuLabs, Gold Weights, to a project with the free toolkit, and updates them.
2. **Why is it better than doing it by hand?** It checks the access, refuses a public project, and never replaces a skill that the
   user wrote or changed. A copy made by hand does not know who changed what.
3. **When else can it be used?** To know if the account has access, and which version the project has, with `check`.
4. **Which arguments does it accept?** `check`, `apply`, `verify`, `--private`, `--replace <skill>`, and `--help`. `check` is its
   dry run. Example:
   `node .agents/skills/gold-weights/scripts/premium-skills/premium-skills.mjs check`
5. **What does it need?** Git 2.36 and Node.js 22.12, or later, and a GitHub session. It installs nothing, and works on
   Windows, macOS, Linux, and WSL. It uses the Git code of `toolkit-update`, so that folder must exist.
6. **When should we stop using it?** When the project no longer uses Gold Weights.
7. **How do you use it?** Say "add gold weights" to your agent. It follows `../../SKILL.md`.

## How it checks the access
It tries to download with SSH, then with HTTPS, and then with the account of GitHub CLI. The first one that works is enough. Git and
GitHub CLI pass the credentials between them: the script never reads, shows, or saves them. No window opens.

To know if the project is public, it asks for each remote as a visitor without an account.

## Where the download is
Inside Git, in `refs/kinsulabs/gold-weights`, from `check` until `verify` ends. So `apply` writes exactly what the user saw. It is
not a branch, and `git push` does not upload it.

| File | What it holds |
|---|---|
| `premium-skills.mjs` | The commands |
| `lib/visibility.mjs` | Stops in a public project |
| `lib/access.mjs` | Downloads with the session of the user, and explains why it could not |
| `lib/gold-weights.mjs` | Reads the versions and the list of premium files, and checks that the package is complete |
| `lib/plan.mjs` | Decides what happens with each skill |
| `lib/report.mjs` | Shows the plan |
