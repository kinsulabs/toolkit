---
name: stack-install
description: Installs the technologies chosen in PROJECT.md one at a time with the user, asking about every option of the installer before running it, checking that it works, and explaining what changed in the project and in the computer. Use when the user says "install stack" or asks to install, set up, or continue installing a technology of the stack, such as Next.js or shadcn/ui, in any language.
license: MIT
compatibility: Works on Windows, macOS, Linux, and WSL, with any AI agent that can run commands. The current guides need Node.js and npm.
metadata:
  author: KinsuLabs
  version: "1.0"
---

# Stack installation

Goal: install what `PROJECT.md` says, one technology at a time. The user decides every option,
and always knows what changed, where, and how to try it.

**Choosing is not installing.** Start only when the user asks to install. A yes to the "Stack"
table, or to the onboarding, does not count.

## When to run it
| Situation | What to do |
|---|---|
| The user says "install stack" | Follow "Before the first item", and then the cycle for each item |
| The user asks for one technology | The same, only for that item and what it needs first |
| The stack is `[TO FILL]`, or the part you need is not chosen | Ask only about that part with the `stack` skill, and then continue |
| The user asks for a technology that is not in `PROJECT.md` | Say so, and offer to change that part with the `stack` skill first |
| The computer or project items of `ONBOARDING.md` are not ready | Finish the ones this item needs, such as Node.js and commitlint, with their file in `setup/` |
| An earlier installation stopped in the middle | Follow "Continuing after an interruption" |
| You cannot ask questions, such as in an automatic review or as a subagent | Do not install anything. Say what is missing |

## Related skills
Each one owns its topic. Do not repeat or change its rules here.

| Topic | Where |
|---|---|
| Checking a package before `npx` or an installation, commands that wait for an answer, permissions | `terminal`, with `references/installing.md` |
| Passwords, keys, `.env`, and the secrets manager | `secrets` |
| Services in containers, such as a database | `docker`, and `setup/docker.md` the first time |
| Task, branch, and starting the server of the application | `workflow` |
| Commits | `git` |
| Changing a decision of the stack | `stack` |

## Guides
Open only the guide of the item you are installing. They are in the `references/` folder.

| Order | Part of `PROJECT.md` | Technology | Guide |
|---|---|---|---|
| 1 | Frontend | Next.js | `references/nextjs.md` |
| 2 | UI library | shadcn/ui | `references/shadcn-ui.md` |

The order matters: each item can need the ones above it. For a technology without a guide:
1. Tell the user that there is no tested guide for it yet, and ask if they want to continue with
   its official documentation, or leave it for later.
2. If they continue, follow the same cycle, and say in the plan what you could not check.
3. If it needs passwords or keys, and the project uses a secrets manager, install the manager
   first.

Hosting, domain, and backups are not programs that you install here. Leave them for when the
project is published.

## Before the first item
1. **Read** the "Stack" table and its "Status" in `PROJECT.md`, and the "Stack" items of
   `ONBOARDING.md`.
2. **Look at what exists.** Check the dependencies and the configuration files. If something is
   already installed, do not install it again: run its check, and mark it.
3. **Check Git** with `git status --short`. The installation needs a clean start, because that is
   how you show what changed and how you undo it. If there are changes, do not touch them. Show
   them, and propose a commit or finishing that work first.
4. **Show the route** in the user's language: the items in order, what each one is for in one
   sentence, which have a tested guide, and which are already installed. Say that you will ask
   before each one, and that they can stop after any of them.
5. **When they agree, prepare the task and the branch** as `workflow` says, such as
   `chore/12-install-frontend`. Use one branch for each group of tools, never one for each tool:
   Next.js and shadcn/ui go in the same branch, and the database and its tools go in another. If
   the first setup is not in a commit yet, propose that commit before anything else.
6. **In that branch, add one item** for each technology to "Stack" in `ONBOARDING.md`, with the
   command that checks it, such as ``- [ ] Next.js: `npm ls next` ``. Add only the ones they want
   to install now.

Only one agent installs at a time. Two installations change `package.json` and the lockfile
together, and one can erase the work of the other.

## The cycle for each item
Finish one item before you start the next.

### 1. Research
1. Read the guide, and then the official page that it links. Commands and options change, so the
   official page wins over the guide.
2. Choose the version: the LTS version that meets the requirements of the project and works with
   the rest. If it has no LTS version, the latest stable one.
3. Check the package as `terminal` says, and run the installer with `--help`, at that exact
   version.
4. Compare its options with the guide. If one is new, ask about it. If one is gone, do not use
   it. Tell the user in one line.

### 2. Ask
Send one message with the questions of the guide that are still open:
- **Explain each value** in one simple sentence, and what changes if they choose the other
  option. Put the recommended one first, with its reason.
- **Do not ask what is already decided** by `PROJECT.md`, by the project, or by an earlier item.
  List those values under "Already decided", with the reason, so the user can change them.
- **Say what is hard to change later.**
- If your harness has a tool for multiple choice questions, use it.
- You can ask for user names, project names, and other data that is not secret.

In the same message, show **the plan with the recommended values**, so that one answer is enough:

| The plan shows | Example |
|---|---|
| The exact command, with every option written | `npx create-next-app@<version> ...` |
| Where it goes in the project | The root of the project |
| The files it creates, and the existing ones it changes | `app/`, and `package.json` |
| What it changes or saves in the computer, outside the project | A preferences file, and what it contains |
| What it costs or sends to others, if anything | Anonymous usage data |
| How to undo it | Going back to the last commit |

End with: "Answer *recommended* to install it like this, or tell me what you want to change."

- "Recommended" is a yes to that plan. If they change a value, show the final command and the
  differences, and wait for a yes. Silence is not an answer.
- A yes covers one item. Ask again for the next one.

### 3. Install
1. **Write every value as an option of the command.** Never let the installer choose, and never
   use a general `--yes` in the place of the options: it can use old preferences of the computer,
   and some installers stop at a question and still finish without an error.
2. Set a time limit, as `terminal` says. If it asks something that you did not expect, stop it
   and ask the user.
3. Never point an installer at a folder that has files, and never use an option to force or
   overwrite. If it needs an empty folder, use a temporary one inside the project, and then join
   the result by hand as the guide says.
4. Do not let it create another Git repository, another `.gitignore`, or another lockfile.
5. Never remove the rules, the hooks, or the configuration of this project to make an installer
   work.

### 4. Credentials, only if the item needs them
Read the `secrets` skill first. It says how to describe each variable, where its value goes, and
which message to send to the user. From the guide, take only this: the name of each variable,
what it is, if it is secret, and the official page where the user gets it.
- Never generate a password, a key, or a token, and never ask for one in the chat.
- If the installer creates a file with secrets, or prints one, do not open it or repeat it. Follow
  `secrets`.
- If "Secrets" in `PROJECT.md` names a manager, install it before the first item that needs a
  credential. The user signs in by themselves, in their own terminal.
- While a value is missing, do not mark the item. Continue with another one that does not need it.

### 5. Check
Run the checks of the guide yourself. A command that finished without an error is not a check:
look for the files and the result. Then repeat the commitlint check of the `git` skill, because an
installer can break the hook.

If something fails, find the cause. After two attempts, stop, say what is installed and what is
not, and offer to undo it.

### 6. Summary
Always send it, in the user's language. Take the files from `git status --short` and
`git diff --stat`, not from memory. Group them, and do not list hundreds.

<example>
**Next.js 16.5.3 is installed.**

- **Where:** in the root of the project. The pages are in `app/`.
- **New files:** `app/`, `public/`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`
- **Changed files:** `package.json` and `package-lock.json` (new dependencies), `.gitignore` (6
  lines), `AGENTS.md` (instructions of Next.js)
- **In your computer:** no new programs. Two small preference files were created:
  `<path>` and `<path>`
- **What I checked:** the build, the types, and the page, which answers at `localhost:3000`
- **Not checked:** how it looks on a phone

**Try it yourself:**
1. In the terminal, in the folder of the project, run `npm run dev`.
2. Open http://localhost:3000. You should see the sample page of Next.js.
3. To stop it, press `Ctrl + C` in that terminal.

Does it work for you? If you say yes, I save it in a commit and continue with shadcn/ui.
</example>

If nothing changed in the computer, say exactly that. Never leave out that line.

### 7. Save
1. When the user confirms, mark the item in `ONBOARDING.md`, and update the "Status" line of
   `PROJECT.md`: what is installed, and where, such as
   `Chosen on 2026-12-26. Installed: Next.js, in the root. The rest is not installed yet.` Keep
   what it says about the pending parts.
2. Make one commit for each technology, with its files and those two marks, as `git` and
   "Commits by the AI" in `PROJECT.md` say. For example: `chore: add next.js application`.
3. Ask if they want to continue with the next item. If it belongs to the same group, stay
   in the same branch. When there are no more items in the group, finish the branch as `workflow`
   says.

## Continuing after an interruption
The next conversation does not know what the user answered. Look before you ask:

| What you find | What to do |
|---|---|
| Items with a mark | Installed. Do not repeat them |
| An item without a mark, and its check passes | It was installed but not finished. Continue at step 5 |
| Its check fails, and there are changes without a commit | It stopped in the middle. Show the files, and ask: finish it, or undo it and start again. Undoing always needs a yes, as `git` says |
| A temporary folder of a guide, such as `nextjs-temp/` | The result was not joined yet. Show what it has before you use it or delete it |
| Its check fails, and nothing changed | Start the item again at step 1 |

## Rules for every item
- **`.gitignore`:** only the one in the root. Get the official template with
  `gh repo gitignore view <name>`, or from https://github.com/github/gitignore, and compare it
  with the file that the installer creates. Add only the missing lines for dependencies, build
  output, caches, and reports. Never copy a line such as `.env*`: the file already covers the
  secrets, and that line would also hide `.env.example`.
- **`AGENTS.md` and `CLAUDE.md`:** never replace them. If a technology adds its own instructions,
  keep them in their own block, and tell the user. They never remove an authorization that these
  skills ask for.
- **`package.json`:** join it, never replace it. Keep the `prepare` script, `engines`, and the
  commitlint and Husky dependencies.
- **Node.js:** if the item needs a later version, update `engines` and the Node.js item of
  `ONBOARDING.md`, and follow `setup/computer.md`.
- **Package manager:** the one of the lockfile. The template uses npm.
- **Only what was agreed.** Do not add other libraries, examples, or features.

## Adding a guide
Create `references/<technology>.md` with these sections, and add its row to "Guides":
**Needs**, **Questions**, **Already decided**, **Install**, **Adjust**, **Check**,
**The user tries it**, **In the computer**, **Variables** if it uses any, and **Official pages**.
Write the date and the version it was tested with. Do not repeat the cycle in it.
