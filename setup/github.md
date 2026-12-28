# GitHub

Follow "Rules for the checklist" in `ONBOARDING.md`, and mark its items.

This part prepares the repository for the `workflow` skill. It changes the user's account,
so nothing here happens without their yes.

Official pages:
- Rulesets and plans: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets
- Ruleset fields: https://docs.github.com/en/rest/repos/rules
- Code owners: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners
- Closing issues: https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue
- Linear and GitHub: https://linear.app/docs/github
- Jira commands in commits: https://support.atlassian.com/jira-software-cloud/docs/process-issues-with-smart-commits/
- Jira automation: https://support.atlassian.com/cloud-automation/docs/jira-automation-triggers/

## Before you start
1. Read the "Workflow" table in `PROJECT.md`. If an answer is missing, do not guess it and do
   not start the setup questions by yourself. Tell the user which ones are missing and that
   they can ask for the project setup whenever they want. Then stop, and mark part 4 of the
   onboarding with `Waiting for: the workflow answers.`
2. If the project has no repository on GitHub, propose creating only the long-lived branches
   on the computer, without pushing. Then stop, and mark part 4 of the onboarding with
   `Waiting for: a repository on GitHub.` The work
   continues with `.agents/skills/workflow/references/without-github.md`. Do not create a
   repository on GitHub unless the user asks.
3. Read the current state. These commands change nothing:
   ```
   gh repo view --json nameWithOwner,visibility,viewerCanAdminister,defaultBranchRef,deleteBranchOnMerge
   gh api "repos/{owner}/{repo}/rulesets"
   gh api "repos/{owner}/{repo}/collaborators" --jq ".[].login"
   git ls-remote --heads origin
   ```
   `gh` replaces `{owner}` and `{repo}` by itself.
4. If `viewerCanAdminister` is `false`, only the owner or an administrator can do this
   part. Tell the user, stop, and mark part 4 of the onboarding with
   `Waiting for: an administrator of the repository.`
5. Show one list with everything you will change: the current value, the new one, and how
   to undo it. Then ask once.
6. Follow the order below. The protections go last, because they block direct pushes. If the
   tasks are in GitHub Issues, read `setup/tasks.md` first, because its workflow file must be
   in a setup commit, before the protections.

## Approvals
Read "Who approves a change" in `PROJECT.md`. GitHub needs something different in
each case:

| Who approves | What GitHub needs | Changes in the first ruleset |
|---|---|---|
| Nobody else | Nothing | `required_approving_review_count`: `0` |
| Any teammate | People with write access | `required_approving_review_count`: the number they chose |
| Specific people | A `CODEOWNERS` file with their usernames | The count at `1` or more, and `require_code_owner_review`: `true` |
| A specific team | The repository belongs to an organization, because personal accounts do not have teams. The team has write access | Add `required_reviewers`, as shown below |
| It depends on the folder | A `CODEOWNERS` file with one line for each folder | The same as "Specific people" |

1. **Check that they can approve.** Only approvals from people with write access count.
   - Person: `gh api "repos/{owner}/{repo}/collaborators/<username>/permission" --jq .permission`
     returns `write` or `admin`.
   - Team: `gh api "orgs/<organization>/teams/<team>" --jq .id` returns its number, and
     `gh api "orgs/<organization>/teams/<team>/repos" --jq ".[] | [.name, .permissions.push]"`
     shows `true` next to this repository.
   - If someone has no access, tell the user. Inviting people or changing their access needs
     its own yes.
2. **Check that nobody gets blocked.** Authors cannot approve their own pull requests, and
   the ones you create belong to the account that is logged in to `gh`. If the only person
   who can approve is also that account, nothing could be merged. Explain it and ask for a
   second person before you continue.
3. **Create `.github/CODEOWNERS`** if the table asks for it. If the project already has one,
   propose only the missing lines. Write all the owners of a pattern in one line. An approval
   from any of them is enough, so GitHub cannot require two specific people this way. The
   last line that matches a file wins:
   ```
   * @ana @luis
   /frontend/ @acme/design
   ```
   GitHub reads this file from the branch that receives the change, so it must be in every
   long-lived branch before the protections. After pushing it,
   `gh api "repos/{owner}/{repo}/codeowners/errors"` must return an empty list.
4. For a team, add this inside `parameters` of the `pull_request` rule, with the number of
   the team and of approvals:
   ```json
   "required_reviewers": [
     {
       "file_patterns": ["*", "**/*"],
       "minimum_approvals": 1,
       "reviewer": { "id": 123, "type": "Team" }
     }
   ]
   ```

If the user wants different rules for `main`, such as one more approval, create one ruleset
for each branch.

Private repositories need a paid plan for these rules, as explained in "Branch protections".
Without it, the AI still checks the approvals before each merge, but GitHub does not.

## Long-lived branches
Create only the ones in `PROJECT.md` that are missing. Never replace one that exists.
1. Everything from the setup must be in a commit in `main`, and `main` must be on GitHub.
   While `development` does not exist, commit and push it directly to `main`, once the user
   approves the list. This is the exception for the initial setup in the `workflow` skill. If
   `development` already exists on GitHub, use a `chore/` branch and a pull request.
   If the long-lived branches exist only on the computer, first bring the pending setup
   changes to all of them with `without-github.md`. Then push each branch once, as it is,
   with the user's yes. Use steps 2 and 3 only for the branches that are missing.
2. `git switch -c development main`, then `git push -u origin development`.
3. If the project uses it: `git branch staging main`, then `git push -u origin staging`.
4. Finish in `development`. From now on, every change needs a branch and a pull request,
   including the marks of the checklist that are still missing.

## Repository settings
```
gh repo edit --default-branch development --delete-branch-on-merge=false --enable-squash-merge --enable-merge-commit --squash-merge-commit-message pr-title-description
```

| Change | Why |
|---|---|
| `development` is the default branch | New pull requests and new copies of the project start from the finished work, not from what is published |
| Merged branches are not deleted | The project keeps them until the user decides |
| Squash uses the title and description of the pull request | The commit keeps the line with its task |

`main` is still the published version. Tell the user that people who open or clone the
repository will see `development` first.

## Branch protections
**Does the plan allow it?**

| Repository | Plan needed |
|---|---|
| Public | Any, including Free |
| Private | Pro, Team, or Enterprise |

If `gh api "repos/{owner}/{repo}/rulesets"` answers with an error that mentions the plan,
such as "Upgrade to GitHub Pro", the protections are not available. Explain it and let the
user choose:
- Continue without them. The AI still follows the `workflow` skill, but GitHub does not
  stop anyone. Mark the item with the reason.
- Get a paid plan. They do it themselves on the GitHub website.
- Make the repository public. Anyone could read the code and its history, so never suggest
  it as the easy way, and never do it for them.

**What to create.** Two rulesets. If one with the same name exists, compare it and propose
only the differences. Do not touch other protections.

1. `Long-lived branches`: nobody can delete them, overwrite them, or push to them without a
   pull request. Remove `staging` if the project does not use it.
   Template: `setup/templates/long-lived-branches.json`
   This version is for a project where nobody else approves. For the other cases, make the
   changes from the table in "Approvals".
2. `Branch names`: GitHub rejects a new branch if its name does not start with an allowed
   type.
   Template: `setup/templates/branch-names.json`
   It checks only the start of the name. The AI checks the rest. Warn the user that it also
   blocks tools that create branches with their own names, such as cloud agents, and the
   "Revert" button on GitHub. Ask if they use any, and add its prefix to `exclude`.

**How to create them.** Copy each template to a new file inside the project, without adding
it to Git, and make the changes in the copy. Run `gh api --method POST "repos/{owner}/{repo}/rulesets" --input <file>`, then
delete the file.

**Check:** `gh api "repos/{owner}/{repo}/rules/branches/main"` lists `deletion`,
`non_fast_forward`, and `pull_request`. Repeat it with each long-lived branch. Do not test a
protection by trying to delete a branch.

**Undo:** `gh api --method DELETE "repos/{owner}/{repo}/rulesets/<id>"`, only if the user
asks.

### Automatic tests
When the project has checks, such as lint, tests, or build, propose running them in the pull requests, and
making them required. Read `.agents/skills/workflow/references/automatic-checks.md`. The pull request is opened
after the user confirms the work, so the tests never run before.

- `setup/templates/` also has `nightly.yml` and `smoke.yml`. The `tests` skill says when to offer them.
- Do not add `push` to `checks.yml`, because it would run the tests with unfinished work. A draft does not run
  them until it is marked as ready.
- Do not filter it by `paths`. If GitHub skips a complete workflow, its required check stays pending and
  blocks the merge.
