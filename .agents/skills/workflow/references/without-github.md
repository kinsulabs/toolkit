# Working without GitHub
Use this file while the project has no repository on GitHub. Pull requests do not exist here,
so the user reviews each change on the computer and you merge it after their yes.

The rest of the `workflow` skill still applies: the same branches, names, types, and order.
Do not create a repository on GitHub unless the user asks for it.

## The task
If the tasks are in GitHub Issues, work without a task until the project is on GitHub, and
use a branch name without a number. Jira and Linear work as usual, but their automations do
not run. Change the state with the connector, or ask the user to do it.

## From a work branch to `development`
1. In the work branch, run `git merge development` if `development` has new commits, and
   solve any conflict there.
2. Follow section 7 of `tracking`. If the project has tests, the user confirms the work first, and then you run
   them. Finish the records at the end. Do not merge work that fails.
3. Show the user the complete change with `git diff development...HEAD`, and explain it as
   you would in a pull request: what changes and why, how you checked it, what you did not
   test, and any risk.
4. Read "Who approves a change" in `PROJECT.md`. If someone else must approve, ask the user
   to confirm that they did, because you cannot check it here.
5. Ask if you can merge it, stop, and wait for a clear yes. The original request does not count
   as that yes, even if it was "take it to `development`". The yes covers this merge and its commit, and nothing else. If the answer
   is no, leave the branch as it is.
6. Merge it as one commit. Use the commit format of the `git` skill, and add the line of the
   task if there is one:
   ```
   git switch development
   git merge --squash <branch>
   git commit -m "<type>(<scope>): <description>"
   ```
7. Do not delete the work branch, and do not keep working on it. If it had a worktree, remove it as
   `references/cleanup.md` of `final-audit` says.

## From `development` to `staging` or `main`
Prepare the version first, as `references/environments.md` says. The tag stays on the computer.

Only when the user asks. Show what it includes with `git log --oneline main..development`,
confirm that they tested it, and wait for a clear yes after that. Then keep the same commits:
```
git switch main
git merge --no-ff development -m "chore: move development to main"
git switch development
```
If the project uses `staging`, move the changes to it first, and from there to `main`.

## Urgent fixes
Follow `references/urgent-fixes.md` with these commands instead of pull requests. Each merge
needs its own yes:
1. Create the `fix/` branch from `main`, and merge it into `main` with `git merge --squash`
   and one commit.
2. Bring it back: create `chore/sync-main` from `development`, and run
   `git merge main -m "chore: bring urgent fix back"`. Then, in `development`, run
   `git merge --no-ff chore/sync-main -m "chore: sync main into development"`.

## To undo a merge
Propose `git revert <commit>`, or `git revert -m 1 <commit>` for a merge made with `--no-ff`.

## When the project moves to GitHub
Follow `setup/github.md`. From then on, use pull requests and stop using this file.
