---
name: stack-install
description: Installs the base of the stack chosen in PROJECT.md, which is what the project needs to start on the computer, asking about every option of each installer before running it and checking that it works. Closes with one final message that lists the pending setup, without creating accounts or building features. Use when the user says "install stack" or asks to install, set up, or continue installing a technology of the stack, such as Next.js or shadcn/ui, in any language.
license: MIT
compatibility: Works on Windows, macOS, Linux, and WSL, with any AI agent that can run commands. The current guides need Node.js and npm.
metadata:
  author: KinsuLabs
  version: "1.5"
---

# Stack installation

Goal: leave the base of the project installed and working, one technology at a time. The user
decides every option, and at the end receives one message with what changed and what is pending.

**Choosing is not installing.** Start only when the user asks to install. A yes to the "Stack"
table, or to the onboarding, does not count.

## What the installation covers
**Only the base:** what the project needs to start on this computer, without an account in any
external service.

| Part of `PROJECT.md` | In this installation |
|---|---|
| Frontend, UI library, backend, frontend cache, internationalization | Base |
| Local environment, with the local database, and data access | Base, if the project uses them |
| Database client | Base, if the project uses one. If it is a program for the computer, ask before installing it |
| Linter and formatter. They have no row in `PROJECT.md` | Base, in projects with JavaScript or TypeScript |
| Tests | Base: the tool and its configuration, with `references/setup-and-github.md` of `tests` as the guide, without tests of features and without a Git hook that runs them. To check it, ask for its version. Leave the criterion of the tests out of the plan of this installation |
| Authentication, file storage, backend cache, CMS | Pending |
| Email, payments, scheduled and background jobs, secrets manager | Pending |
| Logs and monitoring, frontend error tracking | Pending. It is the service that receives the logs. The logger of the project needs no account, and arrives with the first task of the server, as `logging` says |
| App, database, cache, and queue hosting, reverse proxy, domain protection, backups | Pending, for when the project is published |

- **Pending parts:** do not install them, do not ask about them, and do not send the user to create
  an account, a project, or a key. They only go in the list of the final message.
- If a base part only works with an external account, such as a database in the cloud without a
  local copy, it is pending too.
- **No features.** Do not build or propose a module, such as authentication, a screen, or a table
  of the database. The user decides what to build, and when.
- A pending part is installed only when the user asks for it by its name, or starts its task.

## When to run it
| Situation | What to do |
|---|---|
| The user says "install stack" | Install the base: "Before the first item", the cycle for each item, and "The final message" |
| The user says "install stack", and "Status" in `PROJECT.md` says `Base installed on <date>` | Do not repeat it. Say in one line that the base is ready, and ask which pending part they want |
| The user asks for one technology by its name, or starts the task of a pending part | The same steps, only for that item and what it needs first. Its final message is only about that item |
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
| Plan file, progress, decisions, and the text of the issues | `tracking`, with its maintenance template |
| Rules of the code, ESLint, and Prettier | `code-quality` |
| Connecting the payment provider, when the user asks for it | `payments` |
| Commits | `git` |
| Changing a decision of the stack | `stack` |

## Guides
Open only the guide of the item you are installing. They are in the `references/` folder, except the
last one.

| Order | Part of `PROJECT.md` | Technology | Guide |
|---|---|---|---|
| 1 | Frontend | Next.js | `references/nextjs.md` |
| 2 | UI library | shadcn/ui | `references/shadcn-ui.md` |
| Last | None. For every project with JavaScript or TypeScript | ESLint and Prettier | `references/linter.md` of the `code-quality` skill |

The order matters: each item can need the ones above it. For a technology without a guide:
1. Tell the user that there is no tested guide for it yet, and ask if they want to continue with
   its official documentation, or leave it for later.
2. If they continue, follow the same cycle, and say in the plan what you could not check.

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
4. **Show the route** in the user's language: the items of the base in order, what each one is for in
   one sentence, which have a tested guide, and which are already installed. Say that you will ask
   before each one, that they can stop after any of them, and that the other parts of the stack
   will be in a list at the end. Do not explain the pending parts now.
5. **When they agree, prepare the task and the branch** as `workflow` says, such as
   `chore/12-install-base`. The whole base is one task and one branch, never one for each tool. It
   is the exception to the small changes that `workflow` asks for, because the installers write
   most of the lines. If the first setup is not in a commit yet, propose that commit before
   anything else. The installation does not need plan mode, because you show a plan and wait for a yes
   before each item. Create its plan file with the maintenance template of `tracking`.
6. **In that branch, add one item** for each technology to "Stack" in `ONBOARDING.md`, with the
   command that checks it, such as ``- [ ] Next.js: `npm ls next` ``. Add only the ones they want
   to install now. A pending part is added only if they asked for it by its name. Save these items
   and the plan file in a first commit, such as `docs: plan the installation of the base`, so each
   installation starts without changes.

Only one agent installs at a time. Two installations change `package.json` and the lockfile
together, and one can erase the work of the other.

## The cycle for each item
Finish one item before you start the next. **Do not send a summary after an item.** Write one line,
such as "Next.js is installed and checked. Now shadcn/ui:", and continue with the questions of
the next one in the same message. After the last item, go to "The final message".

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
In the base, the only secret can be the password of a service that runs on this computer, such as
the local database. It goes in `.env`, even if the project uses a secrets manager. Never ask for a
key of an external service here.

Read the `secrets` skill first. It says how to describe each variable, where its value goes, and
which message to send to the user. From the guide, take only this: the name of each variable,
what it is, if it is secret, and the official page where the user gets it.
- Never generate a password, a key, or a token, and never ask for one in the chat.
- If the installer creates a file with secrets, or prints one, do not open it or repeat it. Follow
  `secrets`.
- When the user asked for a pending part that needs a key, and "Secrets" in `PROJECT.md` names a
  manager, propose installing the manager first. The user signs in by themselves, in their own
  terminal.
- While a value is missing, do not mark the item. Continue with another one that does not need it.

### 5. Check
Run the checks of the guide yourself. A command that finished without an error is not a check:
look for the files and the result. Then repeat the commitlint check of the `git` skill, because an
installer can break the hook.

If something fails, find the cause. After two attempts, stop, say what is installed and what is
not, and offer to undo it. This is a warning, not the final message.

Keep for the final message what is not in Git: what changed in the computer, and what you could
not check.

### 6. Save
1. When the checks pass, mark the item in `ONBOARDING.md`, and update the "Status" line of
   `PROJECT.md`: what is installed, and where, such as
   `Chosen on 2026-12-26. Installed: Next.js, in the root. The rest is not installed yet.` Keep
   what it says about the pending parts.
2. Make one commit for each technology, with its files and those two marks, as `git` and
   "Commits by the AI" in `PROJECT.md` say. For example: `chore: add next.js application`.
3. Continue with the next item, in the same branch.

## The final message
The user receives it **only once**: when the last item is saved, or when they decide to stop.

### Before you send it
1. When the base is complete, write `Base installed on <date>` in the "Status" line of
   `PROJECT.md`, with what is installed and where. It goes in the last commit, or in a small one
   if that commit already exists.
2. Finish the records of the task as `tracking` says, and then the branch as `workflow` says, up to the
   point where it needs the user's yes. If the user decided to stop, first leave in the criteria of
   the plan only what was installed, and write what is missing. This does not need plan mode.
3. Make the list of pending setup, only with parts that `PROJECT.md` really uses:
   - The pending parts of "What the installation covers", and the base items they left for later.
   - What is left for later or waiting in `ONBOARDING.md`, if it is not finished.
   - The automatic checks of the pull requests, if the project is on GitHub and does not have them. Read
     `references/automatic-checks.md` of `workflow`.
   - Leave out what already has a task.
4. Look for MCP servers and other tools that the project does not use, as `references/unused-tools.md` of `terminal` says. If
   there are any, add them at the end of the message. If the user already answered about them, leave them out.

### What it says
Use the user's language. Take the files from `git diff --stat` against the starting branch, not
from memory. Group them, and do not list hundreds.

<example>
**The base of your project is ready.**

| Installed | Where |
|---|---|
| Next.js 16.5.3 | The root of the project. The pages are in `app/` |
| shadcn/ui, with the Nova style | `components/ui/` |

- **Files:** 21 new. `package.json`, `.gitignore`, and `AGENTS.md` changed
- **In your computer:** no new programs. Two small preference files: `<path>` and `<path>`
- **What I checked:** the build, the types, and the page, which answers at `localhost:3000`
- **Not checked:** how it looks, on the computer and on a phone

**Try it yourself**
1. In the terminal, in the folder of the project, run `npm run dev`.
2. Open http://localhost:3000. You should see the sample page of Next.js.
3. To stop it, press `Ctrl + C` in that terminal.

**Pending setup.** Nothing here is urgent, and the project already works without it.
- [ ] 1. Authentication: Better Auth
- [ ] 2. Email: Resend. It needs an account
- [ ] 3. Logs and monitoring: Better Stack. It needs an account
- [ ] 4. Hosting: Vercel, when you publish the project

**I need two answers:**
1. Does the page work for you? If it does, can I merge <link to the pull request> into
   `development`?
2. Do you want me to create one issue for each pending item, so nothing is forgotten? Answer
   "all", "none", or the numbers.
</example>

- Always say what changed in the computer, also when it was nothing.
- **Question 1 follows `workflow` and `PROJECT.md`:**
  - If pushes or pull requests need a yes, ask for that one first, instead of the merge.
  - If someone else must approve, ask only if it works, and say who must review it.
  - Without a repository on GitHub, show the change as `references/without-github.md` of `workflow`
    says, instead of the link.
- Do not recommend which pending item goes first, and do not propose to start one.
- If the user tried it and something fails, fix it and answer only about that. Do not send the
  final message again.
- The closing reports of `workflow`, `secrets`, `docker`, and `terminal` go inside this message.
  Do not send them apart, and do not show the `project-summary`, unless the user asks for it.

### The issues
Create them only for the items that the user chose, in the tool of "Where the tasks are" in
`PROJECT.md`, as section 2 of `workflow` says. Do not create branches.
- **Title:** the result, such as "Errors of the application arrive at Better Stack".
- **Text:** the opening part of the maintenance template of `tracking`, with what you already know, and
  what the user must have, such as an account. Write "To decide when the task starts" in the rest. Never
  write a secret. The plan file is created when its task starts.
- Answer with the links, in one line each, and stop. Do not start any of them.

If the project has no task tool, or its tasks are in GitHub Issues and the repository is not on
GitHub yet, say it instead of asking question 2. Jira and Linear work without GitHub. The pending
parts stay in the "Stack" table of `PROJECT.md`, and the user can ask for the issues later.

## Continuing after an interruption
The next conversation does not know what the user answered. Look before you ask:

| What you find | What to do |
|---|---|
| Items with a mark | Installed. Do not repeat them |
| An item without a mark, and its check passes | It was installed but not finished. Continue at step 5 |
| Its check fails, and there are changes without a commit | It stopped in the middle. Show the files, and ask: finish it, or undo it and start again. Undoing always needs a yes, as `git` says |
| A temporary folder of a guide, such as `nextjs-temp/` | The result was not joined yet. Show what it has before you use it or delete it |
| Its check fails, and nothing changed | Start the item again at step 1 |
| All the items have a mark, but `PROJECT.md` has other parts of the base without installing | The user stopped before. If they ask to continue, show the route with only what is missing |
| All the parts of the base are installed, and "Status" does not say `Base installed on <date>` | Only the final message is missing. Send it |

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
- **One closing.** One line after each item, and one final message for the whole installation.

## Adding a guide
Only for the maintainers of the toolkit. In a project, do not add guides here, because the toolkit
updates this skill. Create `references/<technology>.md` with these sections, and add its row to
"Guides":
**Needs**, **Questions**, **Already decided**, **Install**, **Adjust**, **Check**,
**The user tries it**, **In the computer**, **Variables** if it uses any, and **Official pages**.
Write the date and the version it was tested with. Do not repeat the cycle in it.
