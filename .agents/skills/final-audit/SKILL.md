---
name: final-audit
description: Audits all the work of a task before the user tries it and corrects the errors it finds. Looks for hidden errors, unfinished parts, complex or repeated code, components that could be reused, vulnerabilities, and patched tests, and reports them in one table with critical, warning, and informative findings. With the phrase "clean project", also closes servers, removes worktrees and temporary files without losing work, asks about finished pending documents, and finds code left over from what was deleted. Use when the code of a task is built, after its tests pass, or when the user says "final audit", "clean project", or asks to start the cleanup, in any language.
license: MIT
compatibility: Works with any language and any AI agent. The cleanup needs Git.
metadata:
  author: KinsuLabs
  version: "2.3"
---

# Final audit rules

Goal: the user tries work that was already reviewed and corrected, knows what is still pending and why, and
cleans everything with one phrase.

```
build -> AUDIT -> correct -> final message with the table -> the user confirms -> tests
      -> records -> pull request -> merge

the user says "clean project" -> servers -> temporary files -> worktrees -> pending documents -> code left over
```

## Which tasks
| Task | Audit |
|---|---|
| New module, improvement, bug, or maintenance that changed code | Yes |
| Urgent fix | Only the lines of the correction, by yourself, once |
| Minimal change, as `tracking` defines it, or only documents | No. Read your change once |
| `stack-install`, `toolkit-update`, `versions`, and moving finished changes | No. They have their own checks |

The cleanup belongs to no task. It runs only when the user asks for it.

## Related skills
This skill checks that their rules were followed. It does not repeat them.

| Topic | Skill | If you cannot find it |
|---|---|---|
| Plan, criteria, final message, records, when the tests run | `tracking` | Compare with what the user asked |
| Repeated, complex, or unclear code | `code-quality` | Report what a new person would not understand |
| Vulnerabilities | `security` | Follow each value from outside to where it ends |
| Worktrees, branches, ports | `workflow` | Never delete a branch |
| Processes, and deleting files | `terminal` | Ask before closing or deleting what you did not create |
| Containers and databases | `docker` | Do not touch them |

## 1. The audit
1. **Before it,** finish the review of `security`, if the task needs it, and pass types, lint, and build. Do not spend
   the audit on what a tool finds.
2. **Do it yourself, once,** with the prompt of `references/audit.md`. Do not start a subagent for it.
   - The one who wrote the code defends its own decisions. Read the plan and the complete change again from the files
     and from Git, not from memory, as if another person had written it.
   - Do not repeat the complete audit in the same conversation. It adds noise, not findings.
   - If the user wants a second opinion, give them the same prompt to paste in a new conversation.
3. **Finish the list before you correct.** While you audit, only read. If you correct the first problem, you stop looking
   for the others.
4. **Check each finding yourself:** open the file and the line. Remove what is false.
5. Give it a level:

| Level | When |
|---|---|
| 🔴 Critical | It loses or exposes data, lets someone do what they should not, breaks something, does not meet a criterion of the plan, or says that it works when it does not |
| 🟡 Warning | It works today, but fails in a real case, or will be expensive to change: repeated rules, errors without handling, a test that proves nothing |
| 🔵 Informative | Clearer names, small simplifications, and things that the user should know |

Never lower a level because it is hard to correct, and never leave out something for being "not important". If you found
nothing, say it. Do not invent findings to fill the table.

## 2. Correct
**Correct every error now, in this same task, without asking:** all the critical ones, all the warnings, and every
vulnerability, whatever its level. Follow the skills that apply, as in any other change, and make one commit for each
purpose. Correct an informative one when the code becomes simpler and nothing that works changes.

**Leave it pending only when it needs the user:**

| It needs the user when | Example |
|---|---|
| It changes a criterion of the plan, what the user approved, the data, the permissions, or another module | The link should also close the other sessions |
| There are several good answers, and the user would notice the difference | What to show when there are no results |
| It needs an account, a key, a payment, an external setting, or a person who looks at it | Sending a real email |
| Another skill always asks for that action | Installing a package, or deleting data |
| The error was there before the task | An old screen that hides an error. An old vulnerability next to your change is corrected, as `security` says |

- "It is difficult", "it takes long", and "it is a small problem" are not reasons to leave it pending.
- If the task cannot work without that answer, stop and ask now, as "If something changes" in `tracking` says. If it can,
  continue, and put it in the table.
- **Repeated code:** make the code of this task use what already exists. If you would have to change other modules to join
  them, leave it pending.
- **Tests:** correct the test or the code, but do not run the tests yet. `tracking` says when.

**Then check again** only what you corrected and what uses it, with types, lint, and build. Do it at most twice. What
still fails goes in the table as pending, with what you tried. Never say that it is corrected if you did not check it.

## 3. The report
It goes inside the final message of `tracking`, not apart, in the language of the user. Critical first:

<example>
**Final audit:** 4 findings, 3 corrected and 1 waiting for you.

| Level | Where | What happened | State |
|---|---|---|---|
| 🔴 Critical | `lib/auth/reset.ts:42` | The link worked again after it was used | Corrected: it is marked as used in the same query |
| 🟡 Warning | `app/forgot-password/page.tsx:18` | It repeated the email validation | Corrected: it uses `lib/validation.ts` |
| 🟡 Warning | `lib/email/send.ts:12` | I could not send a real email | **Waiting for you:** add the key `EMAIL_API_KEY` |
| 🔵 Informative | `lib/auth/reset.ts:10` | `data2` did not say what it holds | Corrected: `resetRequest` |
</example>

- For each pending one, say exactly what the user has to do or decide, with your recommendation. Write it in the plan
  too, and offer to create a task for the ones from before.
- If there are more than ten, show the critical ones, the warnings, and the pending ones, and only count the others.
- In a public repository, the details of a vulnerability are only in the chat, as `tracking` says.

## 4. After the tests
When the tests pass, read what changed in the code and in the tests since the audit. If a test was changed only to make
it pass, correct it before the pull request, and say it.

## 5. The cleanup: "clean project"
**It runs only when the user asks for it,** with "clean project", "final cleanup", "start the cleanup", or the same idea in any
language. Never start it by yourself, also not after the tests or the merge: the user may still be trying the work.

When they ask, follow `references/cleanup.md`. It reviews the complete project, not only the last task. The phrase is the yes
to close and delete what passes all its checks. The rest needs an answer, and all the questions go in one message.

At the end of a task that left something open, remind them of the phrase in one line, as `tracking` says. Do not insist.

## When the user says "final audit"
If the task is not merged yet, follow this skill. If the work is already merged, or they want to review a module or the
project, there is no approved plan: show the table, wait for one yes, and correct everything as one task of `tracking`.

In both cases, follow `references/new-in-skills.md` too: it finds what is new in the skills that the user has not decided yet, and
recommends it by category. The audit at the end of each task does not do it.
