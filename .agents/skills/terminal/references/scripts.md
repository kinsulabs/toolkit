# Creating scripts
- Write a script only when the task is repetitive, long, or error-prone.
  Otherwise, run the command directly.
- Write it for the user's environment, and state in the README where it works.
- Save it in a `scripts/` folder next to the resource it affects. If it
  affects the whole project, use `scripts/` at the root.
- One-time script: delete it when done. Remove the folder only if you
  created it and it is empty.
- Reusable script: use a subfolder with a two-word kebab-case name, such as
  `scripts/sync-invoices/`, and add a `README.md` that answers:
  1. Why does this script exist, and what does it automate?
  2. Why is a script better than doing it by hand or on the web?
  3. When else can it be used?
  4. Which flags and arguments does it accept? Include one example.
  5. What does it need installed, and in which environments does it work?
  6. When should we stop using it?
  7. How do you use it, step by step?
- Reusable scripts must:
  - Support `--help`, and reject any option they do not know.
  - Take every value from arguments, never from questions in the terminal.
  - Stop on the first error with a clear message. In Bash, use
    `set -euo pipefail`, because `set -e` alone misses errors inside a pipe.
  - Be safe to run twice.
  - Have `--dry-run` if they change or delete data.
