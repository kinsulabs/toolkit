# Plan mode and models

Checked on 2026-12-27. Commands and models change, so if something here does not match what the
user sees, open the official page and tell the user.

## How to turn on plan mode
| Tool | How | Official page |
|---|---|---|
| Claude Code, terminal | `Shift+Tab` until it says plan mode | https://code.claude.com/docs/en/permission-modes |
| Claude Code, desktop, web, and VS Code | Choose "Plan" in the mode selector of the message box | The same page |
| Codex | `/plan`, or `Shift+Tab` | https://learn.chatgpt.com/guides/best-practices |
| VS Code with GitHub Copilot | `/plan` and the request | https://code.visualstudio.com/docs/agents/run/planning |
| Cursor | `Shift+Tab` in the message box | https://cursor.com/blog/plan-mode |
| OpenCode | Choose the `plan` agent | https://opencode.ai/docs/agents/ |
| Another one | Look for it in its official documentation | |

In plan mode, some tools still allow commands that change files. Do not use them until the yes.

When the user approves the plan, some tools start to build all of it. Build only the first stage, and stop, as section 5 of
`tracking` says.

Some tools also suggest subagents in plan mode. Use one only for research, as `AGENTS.md` says. Write the plan yourself.

**Claude Code, terminal, 2.1.346 or later:** in full screen and with 110 columns or more,
`/plan` can open the plan in a sidebar without turning on plan mode, and `Shift+Tab` skips it. Then
the agent can still change files, so do not change anything until the yes. To use plan mode, they can start with
`claude --permission-mode plan`.

## Which model to recommend
Recommend the family, not the version, and only one that the tool of the user has.

| Company | Strong model | Fast model | Official page |
|---|---|---|---|
| Anthropic | Opus | Sonnet | https://platform.claude.com/docs/en/about-claude/models/choosing-a-model |
| OpenAI | Astra | Sol | https://learn.chatgpt.com/docs/models |
| Another one | The one it recommends for complex code | The one it recommends for everyday code | |

| Moment | Recommend |
|---|---|
| Planning | The strong model, always |
| Building a small change, or a new module with simple logic | The fast model |
| Building something heavy, or related to security, payments, or permissions | The strong model |
| Changing an existing module that needs a migration of the database | The strong model |
| A change that needs others at the same time, in several parts of the project | The strong model |
| You doubt | The strong model, and say why |

- Say it once for each moment, in one line. If the user prefers another one, continue with it.
- **How to change it:** in Claude Code and Codex, `/model`. In the others, the model selector.
- **Claude Code:** `/model opusplan` uses Opus in plan mode and Sonnet to build. Recommend it only
  when the task can be built with the fast model.
- **VS Code with GitHub Copilot:** choose "Approve Plan Only", change the model, and then ask to
  build the plan.
