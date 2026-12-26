# Urgent fixes
When something published is broken and cannot wait for `development`:
1. Create the task and a `fix/` branch from `main`, with only the correction.
2. Send the pull request to `main` and merge it with `--squash` after the user's yes. The
   task closes there, without the review state.
3. Bring the fix back, or the next version will lose it: update both branches, create
   `chore/sync-main` from `development`, run `git merge origin/main`, and send a pull
   request to `development`. Merge it with `--merge`. If the project uses `staging`, move
   it there too.

If undoing the last change is faster and safer, suggest `git revert` instead.
