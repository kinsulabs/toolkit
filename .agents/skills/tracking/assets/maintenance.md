<!-- The header and the closing part go only in the plan file. The opening part is also the text of
the issue. Remove the comments and the instructions in brackets. -->

# [Name of the task]

| | |
|---|---|
| **ID** | [12] |
| **Type** | Maintenance |
| **Module** | [auth] |
| **Task** | [link, or "none"] |
| **Branch** | [chore/21-update-dependencies] |
| **Started** | [YYYY-MM-DD HH:MM] |
| **Plan approved** | [YYYY-MM-DD HH:MM] |
| **Finished** | [empty until the end] |

<!-- OPENING: before the user's yes -->

## What will change?
[What there is today, and what there will be]

## Why now?
[The reason, and what happens if we do not do it]

## What could break?
[The parts that depend on it, and how to go back]

## In which stages will we do it?
[Only with more than one. After each one, the work stops until the user says yes. Remove this part if there is only one]
- [ ] [1. What will be ready]

## What did we agree before starting?
[The answers of the user to the questions, and the decisions that this task must respect, with their ID]

## How do we check that everything still works?
- [ ] [Something that can be checked with yes or no]
- [ ] The tests pass, including the new ones of this task [only if the project has tests. They run last, after the user confirms the rest]
- [ ] The person who uses the application notices no change

<!-- CLOSING: when the task is finished -->

## Which files did we create?
| File | What it does |
|---|---|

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

## What is the ID of the progress?
[P-12]
