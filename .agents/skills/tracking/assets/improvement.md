<!-- The header and the closing part go only in the plan file. The opening part is also the text of
the issue. Remove the comments and the instructions in brackets. -->

# [Name of the task]

| | |
|---|---|
| **ID** | [12] |
| **Type** | Improvement |
| **Module** | [auth] |
| **Task** | [link, or "none"] |
| **Branch** | [feat/15-filter-by-date] |
| **Started** | [YYYY-MM-DD HH:MM] |
| **Plan approved** | [YYYY-MM-DD HH:MM] |
| **Finished** | [empty until the end] |

<!-- OPENING: before the user's yes -->

## Which improvement do we want?
[How it works today, and how it will work]

## How will it help the user?
[What becomes easier, faster, or possible]

## What stays out?
[What someone could expect, and this task does not include]

## What did we agree before starting?
[The answers of the user to the questions, and the decisions that this task must respect, with their ID]

## How will we build it?
[The parts in order, what else uses this module, and if the data needs a migration]

**Stages.** After each one, the work stops until the user says yes:
- [ ] [1. The data: what will be ready]
- [ ] [2. The next part. With only one part, remove this list]

## When is it finished?
- [ ] [Something that can be checked with yes or no]
- [ ] The tests pass, including the new ones of this task [only if the project has tests. They run last, after the user confirms the rest]
- [ ] What the module already did still works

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
