---
name: toolkit-update
description: Updates the files of the KinsuLabs toolkit in a project that already uses it, with a script that replaces what the user did not change, combines what they did, and never touches their answers, records, secrets, or code. Use when the user says "update toolkit", asks for the latest version of the skills, or asks which version of the toolkit they have, in any language.
license: MIT
compatibility: Requires Git 2.36 or later, Node.js 22.12 or later, and internet access to GitHub. Works on Windows, macOS, Linux, and WSL, with any AI agent that can run commands.
metadata:
  author: KinsuLabs
  version: "1.2"
---

# Toolkit update

Goal: bring the project to the latest version of the toolkit without losing anything of the user.

```
get the new version -> check -> user's yes -> branch -> apply -> decide -> verify -> commit -> Gold Weights, if it is there
```

**The script does the work, and you guide.** It compares the files, so do not read or compare them
yourself. Read only the ones that it asks you to review. Never copy or edit a file of the toolkit by
hand to update it.

Start only when the user asks. Do not look for new versions by yourself. The complete toolkit is
updated together, because its skills mention each other.

## Whose is each file
| File | What the script does |
|---|---|
| A file of the toolkit that the user did not change | Replaces it, or deletes it if the toolkit does not use it anymore |
| A file of the toolkit that the user changed, such as `AGENTS.md`, `PROJECT.md`, `ONBOARDING.md`, `package.json`, or a skill | Combines both. The answers and the marks stay. If both changed the same part, it asks for a decision |
| `RULES.md`, `README.md`, `LICENSE`, and the records of `docs/`, when the user changed them | Leaves them as they are |
| A file or a folder of the toolkit that the user deleted | Does not add it again |
| The premium skills of Gold Weights, if the project has them | Never opens them. Section 7 updates them |
| Everything else: the code, `.env`, the plans, and the user's own skills | Never opens it |

## 1. Get the new version
1. Run `git status --short`. If there are changes without a commit, stop. Show them, and propose
   to finish that work first. Never save, move, or discard them to continue.
2. Go to the starting branch and update it, as steps 1 and 2 of section 3 of `workflow` say. If
   `development` does not exist yet, use `main`.
3. Download the official version. These commands change no file of the project:
   ```
   git fetch --no-tags https://github.com/kinsulabs/toolkit main
   git worktree add --detach .worktrees/toolkit FETCH_HEAD
   ```
   If the folder already exists, it is the copy of an earlier update. Remove it as step 6 says, and
   repeat. Use only this address. If the user wants another one, stop and ask why.
4. **If the copy has a different version of this file, follow that one:**
   `.worktrees/toolkit/.agents/skills/toolkit-update/SKILL.md`. The instructions and the script must be from the
   same version.

## 2. Check, and ask for the yes
From the root of the project, run:

```
node .worktrees/toolkit/.agents/skills/toolkit-update/scripts/update-toolkit/update-toolkit.mjs check
```

It is a script of the toolkit, from the official repository, so you do not need to read its code
first. It changes nothing.

- **If it is up to date,** say so in one line with the version, and remove the copy as step 6 says. Then go to section 7 if
  the project has Gold Weights. If it does not, stop.
- **If it stops,** tell the user its message in simple words. Do not look for another way to update.
- **If there is something new,** send one short message in the user's language, and wait for a clear yes:

<example>
**There is a new version of the toolkit: 3.4.0. You have 3.3.0.**
- **What is new:** a skill for invoices, and shorter final messages.
- **Your files:** I will replace 14 files that you did not change, and add 6.
- **I will combine 2,** because you changed them: `AGENTS.md` and `package.json`. Your changes stay.
- **I need a decision in 1:** you and the toolkit changed the same rule of `workflow`. I will show you both.
- **I will delete 1:** `setup/old.md`, which nobody uses now.
- **I will not touch** your code, your answers, your `.env`, or your records.

I will do it in a separate branch, so nothing changes in `main` or `development` until you accept it.
Do I continue?
</example>

The yes covers this list, with its deletions, the branch, and the commit. It does not cover a push or a merge.
This task does not need plan mode, an issue, or a plan file, because the list is the plan.

## 3. Apply
1. Create the branch: `git switch -c chore/update-toolkit-<version>`.
2. Run the same script with `apply`. It writes the files, and does not make a commit.

If the user did not use `check` in this conversation, or changed something after it, run it again before.

## 4. Decide
Only for the files under these titles:

| Title | What to do |
|---|---|
| Needs a decision, in a text file | Open the file, and look for `<<<<<<< yours`. Show the user both parts in simple words, recommend one, and ask. Then write the result, without the marks |
| Needs a decision, in a `.json` file | The value of the user stayed. Show both, recommend one, and ask |
| Not changed, please review | Say what happens, and ask only if the project needs something. For example, move the marks of an old checklist to the new one |
| Combined, in a skill | Read `git diff -- <file>`. If the change of the user now contradicts a new rule, show both and ask |

- Ask everything in one message, with a recommendation in each one.
- Never choose for the user, not even when it looks obvious. Never delete their text to finish faster.
- **If they had changed a skill,** offer once to move that rule to `RULES.md` and leave the skill as the
  toolkit has it. The next update will not have to ask.

Then do what "After updating" says in each new version of `.agents/TOOLKIT.md`, if it applies.

## 5. Verify
1. Run the same script with `verify`. If it finds something, correct it and run it again. If the user
   decided to change an answer of `PROJECT.md`, that row will appear: it is correct.
2. If `apply` said that the dependencies changed, install them with the package manager of the project.
   With npm, it is `npm install`.
3. Run the commitlint check of the `git` skill, and the checks of the project, if it has them.
4. From now on, follow the new files. Read `AGENTS.md` again.

If something fails and you cannot correct it in two attempts, stop and explain it. The starting branch
still has everything as it was.

## 6. Save and close
1. Add the entry to `docs/PROGRESS.md`, as a minimal change of `tracking`, and a decision in `docs/DECISIONS.md` only if
   the user chose between two options in step 4.
2. Make one commit with the files that the script and you changed: `chore: update toolkit to <version>`. Do not
   include `.worktrees/`. The records of step 1 go in this same commit, and the message of step 4 is the only final
   message. Both are the exception to what `tracking` asks for.
3. Remove the copy: `git worktree remove .worktrees/toolkit`. It is only the download, so it does
   not need a yes. If Git refuses, do not force it: say so.
4. If the project has Gold Weights, do section 7 now, before the message.
5. Send one message, and continue as `workflow` says for the push, the pull request, or the merge:

<example>
**The toolkit is in version 3.4.0,** in the branch `chore/update-toolkit-3.4.0`. Your project works the same as before.
- **New for you:** say "prepare an invoice" to use the new skill.
- **Changed:** 14 files replaced, 6 new, 2 combined, and 1 deleted.
- **You decided:** to keep your rule of 2 approvals in `workflow`. It is now in `RULES.md`.
- **What I checked:** your answers are the same, the commit check works, and the build passes.

Can I upload the branch and open the pull request?
</example>

**To go back:** before the merge, stay in the starting branch. After the merge, revert that commit with
`git revert`, which needs a yes because it can delete files.

## 7. Update Gold Weights
Only if `.agents/GOLD-WEIGHTS.md` exists. The free part must be in its commit first, so that a problem here never affects it.

1. Follow the `gold-weights` skill from step 3 of its section 1, in the branch of this update. If the free part was up to date, there is
   no branch yet: it says how to create it.
2. It shows its own list, and needs its own yes. It makes its own commit, with its own entry in `docs/PROGRESS.md`.
3. **If it stops,** such as without access or without connection, the update of the toolkit is still good. Nothing premium changes or is
   deleted. Say it in one line of the final message, with the next step that the script gives.
4. Send only one final message for both parts.

## When you cannot ask
In an automatic review, or as a subagent, run only `check` and give its result. Do not apply it.
