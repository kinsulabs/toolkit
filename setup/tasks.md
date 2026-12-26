# Task tool

Follow the rules at the top of `ONBOARDING-PREREQUISITES.md`, and mark its checklist.

A task is in review while its change is in `development` or `staging`, and it closes when the
change reaches `main`. Each tool needs an automation for that:

| Tool | Check | What to prepare |
|---|---|---|
| GitHub Issues | `gh repo view --json hasIssuesEnabled` returns `true`, the label `in review` exists, and so does the file below | See "GitHub Issues" |
| Linear | You can read a task with the connector, and the user confirms the rules | See "Linear" |
| Jira | You can read a task with the connector, and the user confirms the rules | See "Jira" |
| No task tool | Nothing | Mark the item and write "not used" |

If there is no connector, the project still works: the user creates the tasks, and you give
them the text. Say how to add the connector in their tool. They log in themselves.

## GitHub Issues
An issue can only be open or closed, so a label shows that it is in review.
1. If issues are off, propose `gh repo edit --enable-issues`.
2. Create the label: `gh label create "in review" --description "In development, waiting for main"`.
3. Create `.github/workflows/task-status.yml` from the template below. It must be in every
   long-lived branch, so add it to the setup commit, before the protections:
   Template: `setup/templates/task-status.yml`
   It reads the `Task: #12` lines of the new commits. In private repositories, it uses the
   GitHub Actions minutes of the plan.

## Linear
The user does this once in Linear, because it needs an administrator. Give them the steps
from Linear's page:
1. Connect Linear to this repository.
2. In the team settings, under the pull request automations, add rules by target branch:

   | Target branch | When the pull request opens | When it is merged |
   |---|---|---|
   | `development` | In Progress | In Review |
   | `staging` | No action | No action |
   | `main` | No action | Done |

3. Leave "Link commits" off. With it, Linear marks the task as done when the commit reaches
   the default branch, which is `development`.

## Jira
The user does this once in Jira, because it needs a project administrator:
1. Install the "GitHub for Jira" app and connect this repository.
2. Check that the project has a status for the review, such as "In Review".
3. Create two automation rules with the trigger "Pull request merged":

   | Condition | Action |
   |---|---|
   | `{{pullRequest.destinationBranch}}` equals `development` | Move the task to "In Review" |
   | `{{pullRequest.destinationBranch}}` equals `main` | Move the task to "Done" |

The second rule covers urgent fixes. When `development` moves to `main`, that pull request
has no key in its branch, so the `workflow` skill writes the keys in the merge message, which
Jira reads as a command. It works only if the email of the person who merges is the same in
GitHub and Jira. If it does not, the AI moves the tasks with the connector.
