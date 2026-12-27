# env-file

1. **Why does it exist?** The agent must organize `.env` and say which line to fill, but it cannot
   see the values. This script reads the file and only shows names, lines, and states.
2. **Why is it better than doing it by hand?** The lines are always right, the format is always the
   same on Windows, macOS, and Linux, and no value reaches the conversation.
3. **When else can it be used?** When a teammate clones the project and needs their own `.env`, or
   when the application fails and you want to know if a variable is missing.
4. **Which arguments does it accept?** `check`, `sync`, `set <NAME> <value>`, and
   `present <NAME>...`, with `--dir <folder>`, `--dry-run`, and `--help`. Example:
   `node .agents/skills/secrets/scripts/env-file/env-file.mjs sync --dry-run`
5. **What does it need?** Node.js 22.12 or later, and Git to check that `.env` is ignored. It
   installs nothing.
6. **When should we stop using it?** When the project no longer has a `.env` file.
7. **How do you use it?**
   1. Write the variable in `.env.example`, with the format of the `secrets` skill.
   2. Run `sync` to add it to `.env`.
   3. Run `check` to see its line, and write the value there.
   4. Run `check` again. It ends with code 0 when everything is ready.
