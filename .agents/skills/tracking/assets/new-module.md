<!-- The header and the closing part go only in the plan file. The opening part is also the text of
the issue. Remove the comments and the instructions in brackets. -->

# [Name of the task]

| | |
|---|---|
| **ID** | [12] |
| **Type** | New module |
| **Module** | [auth] |
| **Task** | [link, or "none"] |
| **Branch** | [feat/12-password-reset] |
| **Started** | [YYYY-MM-DD HH:MM] |
| **Plan approved** | [YYYY-MM-DD HH:MM] |
| **Finished** | [empty until the end] |

<!-- OPENING: before the user's yes -->

## What do we want the module to do?
[What a person can do with it, step by step]

## How is it useful for the user?
[The problem it solves]

## What stays out?
[What someone could expect, and this task does not include]

## What did we agree before starting?
[The answers of the user to the questions, and the decisions that this task must respect, with their ID]

## How will we build it?
[The parts in order, the data it needs, who can see or change it, and what happens when it fails]

**Stages.** After each one, the work stops until the user says yes:
- [ ] [1. The data: what will be ready]
- [ ] [2. The next part. With only one part, remove this list]

## When is it finished?
- [ ] [Something that can be checked with yes or no]
- [ ] The tests pass, including the new ones of this task [only if the project has tests. They run last, after the user confirms the rest]

<!-- CLOSING: when the task is finished -->

## Which files did we create?
| File | What it does | The logic inside |
|---|---|---|

## Which files did we edit?
| File | What changed, and why |
|---|---|

## Which decisions did we make?
[The IDs of `docs/DECISIONS.md`, with one line each, or "none"]

## Which tests cover it?
| Test file | Type | What it proves | Result |
|---|---|---|---|

[One row for each file, with its final result, as section 7 of `tests` says. Below, what has no test and why. Without a test tool, write "none"]

## What did the final audit find?
[How many findings it corrected, and what stays pending and why, or "nothing"]

## How fast is it?
[The table of `performance`, with what was not measured and why. Remove this part if the task did not need it]

## What is the ID of the progress?
[P-12]
