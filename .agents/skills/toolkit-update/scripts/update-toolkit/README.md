# update-toolkit

1. **Why does it exist?** It updates the files of the toolkit in a project that already uses it. It
   replaces what the user did not change, combines what they did, and does not open the rest.
2. **Why is it better than doing it by hand?** Copying the new files deletes the answers and the
   changes of the user. An agent that compares more than 80 files uses many tokens, and can miss one.
3. **When else can it be used?** To know which version a project has, with `check`.
4. **Which arguments does it accept?** `check`, `apply`, `verify`, and `--help`. `check` is its dry
   run. Example:
   `node .worktrees/toolkit/.agents/skills/toolkit-update/scripts/update-toolkit/update-toolkit.mjs check`
5. **What does it need?** Git 2.36 and Node.js 22.12, or later. It installs nothing, and works on
   Windows, macOS, Linux, and WSL. It runs from a copy of the new version, never from the project,
   so the script always knows the files that it brings.
6. **When should we stop using it?** When the project no longer follows the toolkit.
7. **How do you use it?** Say "update toolkit" to your agent. It follows `../../SKILL.md`.

## How it knows what the user changed
Git gives the same ID to two equal files. The script compares each file with all the published versions
of the toolkit: if it is equal to one of them, the user did not change it.

| File | What it holds |
|---|---|
| `update-toolkit.mjs` | The commands |
| `lib/repositories.mjs` | Reads the project and the versions from Git, and checks that it is safe to write |
| `lib/plan.mjs` | Decides what happens with each file |
| `lib/merge.mjs` | Combines two versions of a text or a JSON file |
| `lib/apply.mjs`, `lib/verify.mjs`, `lib/report.mjs` | Write, check, and show the plan |
| `lib/user-error.mjs` | The expected problems |
