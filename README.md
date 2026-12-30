<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/kinsulabs/.github/main/profile/assets/KINSULABS-Logo-Blanco.svg">
  <img src="https://raw.githubusercontent.com/kinsulabs/.github/main/profile/assets/KINSULABS-Logo.svg" alt="KinsuLabs" width="360">
</picture>

### The KinsuLabs Toolkit

A free project template with AI skills and configurations for startup founders and engineering teams.

**[Get started](#get-started)** · **[Skills](#skills)** · **[Configurations](#configurations)** · **[Book a strategy call][booking]**

</div>

---

AI coding agents are fast. Without clear rules, they also guess commands, install packages nobody approved and leave a history no one can read.

This toolkit is a project template that gives your agent those rules from the first day. It has no framework, so you choose your own stack, with recommendations for your experience. It works with **Claude Code, Codex, OpenCode, Cursor and VS Code**.

## Get started

You need a GitHub account, [Git](https://git-scm.com) and [Node.js](https://nodejs.org) 22.12 or later. Node.js only runs the commit checks and does not decide your stack.

1. **[Create your project from this template](https://github.com/kinsulabs/toolkit/generate)** and clone it to your computer.
2. Open the folder with your AI coding agent.
3. Send it this message:

   ```text
   Read ONBOARDING.md and prepare this project with me.
   ```

Your agent guides you through four parts: what you are building and how you work, the technologies, your computer and the project, and GitHub. It recommends options for a website or a web application, asks before installing or changing anything, and lets you leave any part for later. **[See how the onboarding works](./docs/onboarding.pdf)** (PDF).

## Skills

A skill is a set of instructions that your agent loads when a task calls for it. The PDF documents explain the rules and where they come from.

| Skill | What it does for you | When it applies | Document |
| :--- | :--- | :--- | :--- |
| **[git](./.agents/skills/git/SKILL.md)** | Checks your setup and keeps a history of atomic commits in the Conventional Commits format. Asks before deleting files, branches or unsaved work. | Connecting an account, staging, committing, or before a push, merge or pull request | [PDF](./docs/skills/git.pdf) |
| **[terminal](./.agents/skills/terminal/SKILL.md)** | Keeps you in control of what runs on your machine: verifies commands and packages, asks before installing or deleting, and keeps secrets out of the chat. Tells you which MCP servers your project does not use. | Running commands, installing tools or writing scripts, or when you ask which tools are not used | [PDF](./docs/skills/terminal.pdf) |
| **[workflow](./.agents/skills/workflow/SKILL.md)** | Takes each change from a task to the published version, with one branch and one pull request per task. Never merges without your approval. | Starting a change, creating branches or tasks, opening or merging pull requests | [PDF](./docs/skills/workflow.pdf) |
| **[tracking](./.agents/skills/tracking/SKILL.md)** | Asks everything it needs and shows you a plan before writing code. Builds it in stages, and waits for your yes after each one. Then records what was done, how and why, so any person or agent can continue. | Starting or finishing a task, making a decision, or asking what was done | [PDF](./docs/skills/tracking.pdf) |
| **[versions](./.agents/skills/versions/SKILL.md)** | Decides the number of each version, writes what changed for your users, and publishes it with a tag and a GitHub Release after your yes. | When you say "publish version", or before moving changes to `main` | [PDF](./docs/skills/versions.pdf) |
| **[docker](./.agents/skills/docker/SKILL.md)** | Shares one copy of each local service between agents, isolates risky work in temporary ones, warns you when memory runs low, and asks before deleting your data. | Using Docker, Compose or Supabase on your computer, or starting or removing a local service | [PDF](./docs/skills/docker.pdf) |
| **[database](./.agents/skills/database/SKILL.md)** | Designs your tables with you, decides who can see and change each thing, and tests every change in a temporary database. Asks for a backup before touching real data, and never writes in production. | Creating or changing tables, permissions or migrations, changing or deleting data, or seeing the database | [PDF](./docs/skills/database.pdf) |
| **[dates](./.agents/skills/dates/SKILL.md)** | Shows each person the correct day and hour, wherever they are, and lets them choose their time zone. Keeps reports, due dates, appointments and monthly charges right, even when a country changes its clock. | Saving, calculating or showing dates and hours | [PDF](./docs/skills/dates.pdf) |
| **[money](./.agents/skills/money/SKILL.md)** | Keeps every amount exact, with its currency and one format in the whole product. Includes a ready module to show, read and calculate money, with the currencies of Latin America, and lets each user choose the format. | Working with prices, totals, taxes, discounts, invoices or currencies | [PDF](./docs/skills/money.pdf) |
| **[effective-dates](./.agents/skills/effective-dates/SKILL.md)** | Decides what happens to your existing records when a price, a rate or a policy changes: from which date it applies, what is recalculated, and what never changes. Shows you the effect before you say yes. | Creating or changing a setting that other records use | [PDF](./docs/skills/effective-dates.pdf) |
| **[secrets](./.agents/skills/secrets/SKILL.md)** | Keeps passwords and keys out of the chat, the code and Git. Organizes `.env` by sections and tells you the exact line to fill in, without seeing the value. | Adding a key or an environment variable, connecting a service, or when a secret was exposed | [PDF](./docs/skills/secrets.pdf) |
| **[payments](./.agents/skills/payments/SKILL.md)** | Charges without repeating or surprising: trials, moving up or down a plan, failed payments, refunds and chargebacks. Keeps the limits of each plan in the screen, the server and the database, and closes the access if someone changes a plan by hand. | Selling subscriptions or single payments, or limiting what each plan includes | [PDF](./docs/skills/payments.pdf) |
| **[authentication](./.agents/skills/authentication/SKILL.md)** | Builds a sign-in that is easy for your users and hard for everyone else: social buttons, passkeys, second factor, company SSO, recovery and account closing. Includes guides for Better Auth and Supabase Auth. | When you ask to build or change how people access your product | [PDF](./docs/skills/authentication.pdf) |
| **[security](./.agents/skills/security/SKILL.md)** | Protects your product from injected scripts, access to other people's data, SMS fraud and other attacks. Reviews each change, fixes what it finds, and gives you a prompt to audit everything again. | Building something that handles data, access, files, messages or AI, or when you say "security audit" | [PDF](./docs/skills/security.pdf) |
| **[tests](./.agents/skills/tests/SKILL.md)** | Writes the tests that prove each feature works, from a calculation to a person using the browser, and accepts none that fails only sometimes. Runs them only when you authorize it, and tells you what each file proves. Includes ready files for Vitest, Playwright and GitHub. | Writing or running tests, when one fails, or when the checks are slow | [PDF](./docs/skills/tests.pdf) |
| **[code-quality](./.agents/skills/code-quality/SKILL.md)** | Keeps your code easy to read and change, with SOLID, DRY, clear names and no over-engineering. Includes a ready configuration of ESLint and Prettier, so a tool checks every change. | Writing, changing or reviewing code | [PDF](./docs/skills/code-quality.pdf) |
| **[debug](./.agents/skills/debug/SKILL.md)** | Finds where an error really starts, layer by layer and with temporary logs. Shows you the cause, its path and the proof, and corrects nothing until you say yes. No patches on top of patches. | When something fails, gives a wrong result, or worked before | [PDF](./docs/skills/debug.pdf) |
| **[logging](./.agents/skills/logging/SKILL.md)** | Leaves a trace of every request, from start to end, without private data. When something fails, your user sees a short number, and with it you find exactly what happened. Includes a ready logger for Next.js and NestJS, and the first alerts. | Building something on the server, creating error pages, or connecting the monitoring | [PDF](./docs/skills/logging.pdf) |
| **[performance](./.agents/skills/performance/SKILL.md)** | Keeps your product fast when it grows: measures each change and shows you the numbers, always divides the lists in pages, sets the size and type of every file, converts the images, and uses a cache only when it helps. Reads your Lighthouse report and tells you what to improve. | Building screens, lists, uploads or queries, when something is slow, or when you share a Lighthouse report | [PDF](./docs/skills/performance.pdf) |
| **[final-audit](./.agents/skills/final-audit/SKILL.md)** | Reviews the complete work before you try it, corrects the errors it finds, and shows you in a table what it corrected and what needs you. When you say "clean project", it closes what the work left open and finds code that nothing uses any more, without losing work. | When a task is built, or when you say "final audit" or "clean project" | [PDF](./docs/skills/final-audit.pdf) |
| **[language](./.agents/skills/language/SKILL.md)** | Keeps code, documentation and product text in the languages you choose, and the addresses (URLs) always in English. | Writing or translating code, commits, documents or product text, or naming a page | [PDF](./docs/skills/language.pdf) |
| **[compliance](./.agents/skills/compliance/SKILL.md)** | Finds the privacy and industry rules of the countries where your users live, tells you what your product needs, and prepares drafts of the legal documents. It is not legal advice. | Using data of people, before publishing, or when a client asks for ISO 27001 or SOC 2 | [PDF](./docs/skills/compliance.pdf) |
| **[project-setup](./.agents/skills/project-setup/SKILL.md)** | Asks what you are building, which languages you use and how you work, and saves the answers in `PROJECT.md` for the whole team. | Once at the start, or when you ask to change an answer | [PDF](./docs/skills/project-setup.pdf) |
| **[stack](./.agents/skills/stack/SKILL.md)** | Recommends a technology for each part of your product, from the database to the backups, according to your experience. Also covers access, payments, roles and companies. It only saves your decisions and installs nothing. | At the start, or when you say "update stack" | [PDF](./docs/skills/stack.pdf) |
| **[stack-install](./.agents/skills/stack-install/SKILL.md)** | Installs the base of your project, one technology at a time, and explains each option before running it. Ends with one message: what changed, how to try it, and a list of the pending setup that it can turn into issues. Tested guides for Next.js and shadcn/ui, with more to come. | When you say "install stack" | [PDF](./docs/skills/stack-install.pdf) |
| **[project-summary](./.agents/skills/project-summary/SKILL.md)** | Shows your whole project in one place: what is ready, your technologies by category, the estimated cost for 10 to 10,000 users and what comes next. | At the end of the setup, or when you say "project summary" | [PDF](./docs/skills/project-summary.pdf) |
| **[toolkit-update](./.agents/skills/toolkit-update/SKILL.md)** | Brings the latest version of this toolkit to your project. A script replaces what you did not change and keeps your answers, your rules and your code. | When you say "update toolkit" | [PDF](./docs/skills/toolkit-update.pdf) |
| **[gold-weights](./.agents/skills/gold-weights/SKILL.md)** | Adds the paid skills of KinsuLabs if your GitHub account has access to them. Never asks for a token, never replaces a skill of yours, and stops if your project is public. | When you say "add gold weights" | [PDF](./docs/skills/gold-weights.pdf) |

<details>
<summary><strong>Where each tool finds the skills</strong></summary>

<br>

The full skills live in `.agents/skills/`. The other folders contain short files that point to them, so each rule lives in one place. If you create a skill of your own, add its short files too, with the same `name` and `description`.

| Folder | Tools |
| :--- | :--- |
| `.agents/skills/` | Codex, OpenCode, Cursor |
| `.claude/skills/` | Claude Code |
| `.github/skills/` | VS Code with GitHub Copilot |

</details>

## Commands

Write any of these to your agent, in any language. They are phrases, not terminal commands.

| Say | What happens |
| :--- | :--- |
| `continue the onboarding` | Continues the first setup where it stopped |
| `update stack` | Chooses or changes the technologies of your project. It installs nothing |
| `install stack` | Installs the base of the technologies you chose |
| `project summary` | Shows what is ready, your technologies, the estimated cost and what comes next |
| `final audit` | Reviews the work again, and corrects what it finds. If the work is already merged, it asks first. It also recommends what is new in the skills, by category |
| `clean project` | Closes the servers, removes the finished worktrees and the temporary files, asks if you finished your `PENDING_` documents, and looks for code that nothing uses any more. It asks before deleting code or anything with unsaved work |
| `security audit` | Looks for security problems and shows them before correcting anything. It also recommends the new rules of security. Use it in a new conversation |
| `publish version` | Chooses the version number, writes what changed and publishes it after your yes |
| `update toolkit` | Brings the latest version of this toolkit and keeps your answers, your rules and your code. It also updates Gold Weights, if you have it |
| `add gold weights` | Adds Gold Weights, the paid skills of KinsuLabs, to a private project. It needs access to them |

## Configurations

| File | What it does |
| :--- | :--- |
| **[PROJECT.md](./PROJECT.md)** | Holds the decisions of your project in one place: product, languages, workflow and stack. Every agent reads it. |
| **[RULES.md](./RULES.md)** | Holds your own rules. They win over the skills, and no update changes them. |
| **[TOOLKIT.md](./.agents/TOOLKIT.md)** | Says which version of the toolkit you have and what changed in each one. |
| **[ONBOARDING.md](./ONBOARDING.md)** | Guides your agent through the first setup, in four parts. It marks what is finished, so it can continue later where it stopped. |
| **[setup/](./setup)** | Holds the steps for each part of that checklist, so your agent opens only the one it needs. |
| **[docs/](./docs)** | Holds the history of your project: a plan for each task in `plans/`, the last 10 tasks in `PROGRESS.md`, the older ones in `PROGRESS_ARCHIVE.md`, the decisions in `DECISIONS.md`, and the steps that only you can do in `pending/`. If your product uses data of people, also the privacy requirements in `COMPLIANCE.md`. |
| **[AGENTS.md](./AGENTS.md)** | Tells your agent which skill to read before each kind of task. `CLAUDE.md` points Claude Code to it. |
| **[.gitignore](./.gitignore)** | Keeps secrets, dependencies and logs out of Git. Your agent proposes the entries your stack needs. |
| **[.npmrc](./.npmrc)** | Waits 7 days before using a new version of a package, because most malicious versions are found in the first days. It needs npm 11.10 or later. |
| **[.gitattributes](./.gitattributes)** | Gives the whole team the same line endings on Windows, macOS and Linux. |
| **[commitlint](./commitlint.config.mjs)** and **[Husky](./.husky/commit-msg)** | Reject commit messages that do not follow Conventional Commits. |
| **[Claude Code permissions](./.claude/settings.json)** | Block reading `.env` files, keys and secrets. Ask before starting a subagent, force pushes, merges, publishing, deletions, commands that discard work, and changes to the files that guide your agent. |

> [!NOTE]
> The Claude Code permissions reduce accidents. They are not a complete security boundary, because the same action can be written as a different command.

## Update

New skills and corrections reach a project only when you ask for them. Say this to your agent:

```text
update toolkit
```

If your project is from before version 1.0.0, it does not have that skill yet. Send this message once:

```text
Update the KinsuLabs toolkit of this project.
1. Run "git status --short". If there are changes without a commit, stop and tell me.
2. Run: git fetch --no-tags https://github.com/kinsulabs/toolkit main
3. Run: git worktree add --detach .worktrees/toolkit FETCH_HEAD
4. Read .worktrees/toolkit/.agents/skills/toolkit-update/SKILL.md completely and follow it.
   Steps 2 and 3 already downloaded the new version.
Do not change any file of the project until I say yes.
```

Your agent shows you what will change and waits for your answer. It works in a separate branch.

## Make it yours

- Replace this README with your own.
- Change `my-project` in `package.json` to the name of your project.
- Write your own rules in `RULES.md` instead of changing the skills, so you can update them without conflicts.
- Delete `docs/skills/` if you do not need the technical documents. Use `docs/` for the documents of your project.
- Choose a license for your project. The files from this toolkit remain under the MIT License, so keep its notice with them, for example by moving `LICENSE` to `.agents/LICENSE`.

## Work with us

The toolkit gives your agent better rules. A strategy call looks at your product.

In one hour, we examine where your startup stands, find what is holding it back and define what to do next. You leave with clear priorities, to act on with or without us. If you want continued guidance, we can also discuss one-to-one mentorship for founders.

<div align="center">

**[Book a strategy call][booking]**

<sub>One hour. USD 100.</sub>

</div>

## License

Released under the [MIT License](./LICENSE).

<div align="center">

<sub>The art of kintsugi, applied to software. Founded in Colombia by Nick Rueda.</sub>

</div>

[booking]: https://kinsulabs.cal.com/nick/strategy-call
