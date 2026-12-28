# Urgent fixes
When something published is broken and cannot wait for `development`:
1. Ask for plan mode and show the short plan of a bug, with its diagnosis, as `tracking` and `debug` say. After the user's yes, create
   the task and a `fix/` branch from `main`, with only the correction and its records. Correct first.
   If the project has tests, run them when the user confirms that it works. Then write the plan file and the
   records, before the pull request.
2. If the project uses versions, add the new number and its entry in this branch, as "An urgent fix" of the
   `versions` skill says. Send the pull request to `main` and merge it with `--squash` after the user's yes. The
   task closes there, without the review state. Then create the tag, as that skill says.
3. Bring the fix back, or the next version will lose it: update both branches, create
   `chore/sync-main` from `development`, run `git merge origin/main`, and send a pull
   request to `development`. Merge it with `--merge`. If the project uses `staging`, move
   it there too.

If undoing the last change is faster and safer, suggest `git revert` instead.
