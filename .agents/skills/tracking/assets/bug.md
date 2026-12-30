<!-- The header and the closing part go only in the plan file. The opening part is also the text of
the issue. Remove the comments and the instructions in brackets. -->

# [Name of the task]

| | |
|---|---|
| **ID** | [12] |
| **Type** | Bug |
| **Module** | [auth] |
| **Task** | [link, or "none"] |
| **Branch** | [fix/18-wrong-total] |
| **Started** | [YYYY-MM-DD HH:MM] |
| **Plan approved** | [YYYY-MM-DD HH:MM] |
| **Finished** | [empty until the end] |

<!-- OPENING: before the user's yes -->

## What is the bug?
[One or two sentences]

## Which action causes it?
[The steps to repeat it, in order]

## What does the user see when it happens?
[The exact message or the wrong result]

## What should happen?
[The correct result]

## How much does it affect the user?
[One level, and why]
<!-- Critical: nobody can use the application, or data is lost or exposed. High: an important
action does not work, and there is no other way. Medium: it fails, but there is another way.
Low: it is only visual or a small discomfort. -->

## Where does it happen?
[Development, staging, or production]

## What did we agree before starting?
[The answers of the user to the questions, and the decisions that this task must respect, with their ID]

## How will we correct it?
[The file and the line where it starts, the proof, the layers that it crosses, and the correction. If it is not proved, say
"probable" and what is missing]
[Only if the correction has more than one stage, a list: `- [ ] 1. What will be ready`. After each one, the work stops until the user says yes]

## When is it finished?
- [ ] The steps that caused it now give the correct result
- [ ] [Something else that can be checked with yes or no]
- [ ] The tests pass, including a new one that fails if the bug comes back [only if the project has tests. They run last, after the user confirms the rest]

<!-- CLOSING: when the task is finished -->

## What caused the error?
[The real cause, not the symptom]

## Which files did we edit?
| File | What was wrong, and why we changed it |
|---|---|

## Which files did we create?
| File | What it does | The logic inside |
|---|---|---|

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
