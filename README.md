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

This toolkit is a project template that gives your agent those rules from the first day. It has no framework, so you choose your own stack. It works with **Claude Code, Codex, OpenCode, Cursor and VS Code**.

## Get started

You need a GitHub account, [Git](https://git-scm.com) and [Node.js](https://nodejs.org) 22.12 or later. Node.js only runs the commit checks and does not decide your stack.

1. **[Create your project from this template](https://github.com/kinsulabs/toolkit/generate)** and clone it to your computer.
2. Open the folder with your AI coding agent.
3. Send it this message:

   ```text
   Read ONBOARDING-PREREQUISITES.md and prepare this project with me.
   ```

Your agent first asks a few questions, such as which language to use, who approves changes and where you keep your tasks. Then it checks your computer and the project, shows you what is missing and asks before changing it.

## Skills

A skill is a set of instructions that your agent loads when a task calls for it. The PDF documents explain the rules and where they come from.

| Skill | What it does for you | When it applies | Document |
| :--- | :--- | :--- | :--- |
| **[git](./.agents/skills/git/SKILL.md)** | Checks your setup and keeps a history of atomic commits in the Conventional Commits format. Asks before deleting files, branches or unsaved work. | Connecting an account, staging, committing, or before a push, merge or pull request | [PDF](./docs/git.pdf) |
| **[terminal](./.agents/skills/terminal/SKILL.md)** | Keeps you in control of what runs on your machine: verifies commands and packages, asks before installing or deleting, and keeps secrets out of the chat. | Running commands, installing tools or writing scripts | [PDF](./docs/terminal.pdf) |
| **[workflow](./.agents/skills/workflow/SKILL.md)** | Takes each change from a task to the published version, with one branch and one pull request per task. Never merges without your approval. | Starting a change, creating branches or tasks, opening or merging pull requests | [PDF](./docs/workflow.pdf) |
| **[language](./.agents/skills/language/SKILL.md)** | Keeps code, documentation and product text in the languages you choose. | Writing or translating code, commits, documents or product text | [PDF](./docs/language.pdf) |
| **[project-setup](./.agents/skills/project-setup/SKILL.md)** | Asks the first questions and saves your answers in `PROJECT.md` for the whole team. | Once at the start, or when you ask to change an answer | [PDF](./docs/project-setup.pdf) |

<details>
<summary><strong>Where each tool finds the skills</strong></summary>

<br>

The full skills live in `.agents/skills/`. The other folders contain short files that point to them, so you edit each rule in one place. If you change the `name` or `description` of a skill, update its short files too.

| Folder | Tools |
| :--- | :--- |
| `.agents/skills/` | Codex, OpenCode, Cursor |
| `.claude/skills/` | Claude Code |
| `.github/skills/` | VS Code with GitHub Copilot |

</details>

## Configurations

| File | What it does |
| :--- | :--- |
| **[PROJECT.md](./PROJECT.md)** | Holds the decisions of your project in one place: languages, workflow and stack. Every agent reads it. |
| **[ONBOARDING-PREREQUISITES.md](./ONBOARDING-PREREQUISITES.md)** | Guides your agent through the setup of your computer, the project and the stack you choose. The agent marks each item when its check passes. |
| **[setup/](./setup)** | Holds the steps for each part of that checklist, so your agent opens only the one it needs. |
| **[AGENTS.md](./AGENTS.md)** | Tells your agent which skill to read before each kind of task. `CLAUDE.md` points Claude Code to it. |
| **[.gitignore](./.gitignore)** | Keeps secrets, dependencies and logs out of Git. Your agent proposes the entries your stack needs. |
| **[.gitattributes](./.gitattributes)** | Gives the whole team the same line endings on Windows, macOS and Linux. |
| **[commitlint](./commitlint.config.mjs)** and **[Husky](./.husky/commit-msg)** | Reject commit messages that do not follow Conventional Commits. |
| **[Claude Code permissions](./.claude/settings.json)** | Block reading `.env` files, keys and secrets. Ask before force pushes, merges, deletions and commands that discard work. |

> [!NOTE]
> The Claude Code permissions reduce accidents. They are not a complete security boundary, because the same action can be written as a different command.

## Make it yours

- Replace this README with your own.
- Change `my-project` in `package.json` to the name of your project.
- Delete `docs/` if you do not need the technical documents.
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
