# Tools that this project does not use

A tool here is an MCP server, a plugin, or a connector that your harness (the app or tool running you) loads.
One that the project does not need takes space in the conversation, can confuse you, and keeps an access open for nothing.

## How to check
1. Look only at the tools that you already see in this conversation. Do not open their configuration files, because they
   can contain keys, and do not call the tools to find out what they do.
2. Compare each one with "Stack" and with the task tool in `PROJECT.md`. A tool has a use if it belongs to a
   technology, a service, or the task tool of the project, or if it helps to build any project, such as one that
   searches documentation.
3. Leave out the tools that are part of the harness, and the ones that `docs/DECISIONS.md` says that the user keeps.
4. If nothing is left, say nothing. If you cannot see which tools are loaded, do not guess: say it only if the user asked.

## How to say it
One short message, once, with all of them. You cannot know if the user needs a tool in another project, so say that it
**looks** unused, and offer to turn it off only here. Never recommend deleting it.

<example>
These tools are on, and this project does not seem to use them:

| Tool | Why it looks unused |
|---|---|
| Stripe | The project charges with Polar |
| Jira | The tasks are in GitHub Issues |

You can turn them off only for this project with `/mcp`. Do you want to keep any of them?
</example>

- The user turns them off. Never turn off, remove, or disconnect one yourself, and do not edit its configuration.
- If the user wants to keep one, write it in `docs/DECISIONS.md` with the reason, and do not mention it again.
- If they do not answer, continue with the work. This never blocks a task.

## Where the user turns them off
The commands change. If one does not work, read the official page of the harness.

| Harness | See them | Turn one off |
|---|---|---|
| Claude Code | `/mcp` | In `/mcp`. The choice is saved for this project |
| Codex | `/mcp` | `enabled = false` in the section of that server, in `config.toml`. In the file of the user, it applies to all the projects |
| GitHub Copilot CLI | `/mcp` | `copilot mcp disable <name>`. Tell the user to check if it applies to all the projects |
| VS Code | "MCP: List Servers", in the command palette | "Disable", in the menu of that server. If it asks, choose this workspace |
| OpenCode | `opencode mcp list` | `"enabled": false` in that server, in the `opencode.json` of the project |
| Any other | Its settings, in the part about MCP, plugins, or connectors | The same place |
