---
name: gold-weights
description: Adds the paid skills of KinsuLabs, called Gold Weights, to a project that already uses the free toolkit, and updates them later. Checks the user's own access to the private repository with their GitHub session, and never asks for a token. Use when the user says "add gold weights", asks to install or update the premium skills, or cannot get access to them, in any language.
license: MIT
compatibility: Requires the KinsuLabs toolkit 1.6.0 or later, Git 2.36 or later, Node.js 22.12 or later, and a GitHub session with SSH, HTTPS, or GitHub CLI. Works on Windows, macOS, Linux, and WSL, with any AI agent that can run commands.
metadata:
  author: KinsuLabs
  version: "1.0"
---

# Gold Weights

Goal: bring the paid skills of KinsuLabs to a project of a member, without risking their work or the license.

```
check -> user's yes -> branch -> apply -> verify -> commit
```

**The script does the work, and you guide.** This skill has no premium content: it only brings it. Never download, copy, or
edit a premium file by hand, and never look for another way when the script stops.

Start only when the user asks. Do not offer Gold Weights by yourself.

## Rules that always apply
- **Never ask for a token, a password, or a key,** and do not run commands that show one, such as `gh auth token`. The
  script uses the session that the user already has.
- **Never in a public place.** The premium skills cannot be in a public repository. If the user later wants to make this
  project public, tell them first: deleting the files is not enough, because they stay in the Git history.
- **Never delete by losing access.** If the access or the connection fails, everything that the project has stays as it is.
- The premium skills follow the same rules as the others: `RULES.md` wins, and the user does not edit them.

## 1. Check
1. Run `git status --short`. If there are changes without a commit, stop. Show them, and propose to finish that work first.
2. Go to the starting branch and update it, as steps 1 and 2 of section 3 of `workflow` say. If `development` does not exist
   yet, use `main`.
3. From the root of the project, run:
   ```
   node .agents/skills/gold-weights/scripts/premium-skills/premium-skills.mjs check
   ```
   It downloads the newest version inside Git, and changes no file. It can take a minute.

**If it stops,** tell the user its message in simple words, with the next step that it gives. Its messages cover these cases:

| Case | What the user needs to do |
|---|---|
| The toolkit is older than the one that is needed | Say "update toolkit" first |
| The project is public | Make it private, or use another project. You do not do it for them |
| It cannot know if the project is public | Answer you. Only if they say that it is private, repeat with `--private` |
| There is no GitHub session | Start it in their own terminal. `setup/github.md` has the steps |
| The invitation is not accepted | Open the link and accept it, with the account that the message names |
| The account has no access | Use the account of the purchase, or write to the address in the message |
| GitHub does not answer | Try later. Never say that they lost the access |

## 2. Ask for the yes
Send one short message in the user's language, and wait for a clear yes:

<example>
**You have access to Gold Weights 1.0.0.** I will add one skill:
- **ui:** the screens and the texts of your product.

They are 17 new files, in a separate branch. I will not touch your code, your answers, or your other skills.

Do I continue?
</example>

The yes covers this list, the branch, and the commit. It does not cover a push or a merge. This task does not need plan mode,
an issue, or a plan file, because the list is the plan.

**Decisions.** Ask them in the same message, with your recommendation. The script never chooses, and what is not decided stays as it is.

| The script says | What to do |
|---|---|
| "You already have your own skill with this name" | The skill of the user stays. Recommend changing the name of theirs, in its own commit, and running `check` again. The other option is to continue without the premium one |
| "You changed this premium skill" | It is not replaced. Show in simple words what they changed, and recommend moving that rule to `RULES.md`. If they agree, write it there in the work branch, make that commit, and use `--replace <skill>` in the three commands. If they do not, the skill stays in its older version |
| "You deleted it before" | It is not added again. If they want it back, use `--replace <skill>` |
| "Its folder is a link" | Say it, and ask how they want to organize it. Never write through a link |
| "The new version does not use them" | The files stay. Offer to delete them, and wait for a yes with the list |

If it says that Gold Weights is up to date, say so in one line and stop.

## 3. Apply and verify
1. Create the branch: `git switch -c chore/add-gold-weights`, or `chore/update-gold-weights-<version>` if it was already
   installed. When you come from "update toolkit", stay in its branch.
2. Run the same script with `apply`, and with the same options as `check`. It writes the files, without a commit.
3. If it is an update, do what "After updating" says in each new version of `.agents/GOLD-WEIGHTS.md`, if it applies.
4. Run it with `verify`. If it finds something, run `check` and `apply` again only after you understand the reason. If it still
   fails, stop and explain it. The starting branch has everything as it was.

## 4. Save and close
1. Add the entry to `docs/PROGRESS.md`, as a minimal change of `tracking`.
2. Make one commit with those files and nothing else: `chore: add gold weights <version>`, or
   `chore: update gold weights to <version>`.
3. From now on, read the table of `.agents/GOLD-WEIGHTS.md` before each task, as `AGENTS.md` says.
4. Send one message, always with the line about the license, and continue as `workflow` says for the push, the pull request, or the
   merge:

<example>
**Gold Weights 1.0.0 is in your project,** in the branch `chore/add-gold-weights`.
- **New for you:** I will follow the `ui` skill each time that we build a screen. You do not need to ask for it.
- **To update it:** say "update toolkit".
- **Remember:** the license is personal. If you deliver this code to a client, leave these skills out.

Can I upload the branch and open the pull request?
</example>

The entry and this message are the only record and the only final message, as an exception to what `tracking` asks for.

**To go back:** before the merge, stay in the starting branch. After the merge, revert that commit with `git revert`, which needs a
yes because it deletes files.

## If the user delivers the project
The license lets the member deliver the code, but not these skills. When they say that they will give the repository to a client,
or give access to it, remind them once. `.agents/GOLD-WEIGHTS.md` has the list of what to leave out. The files also
stay in the Git history, so the simple way is to deliver a copy without the skills and without the history. The user decides and
does it.

## When you cannot ask
In an automatic review, or as a subagent, do not run this skill.
