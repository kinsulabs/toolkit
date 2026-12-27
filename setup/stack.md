# Stack

This project starts as a template, so nothing is decided here. Never choose a stack for the user.

| The user wants to | Follow |
|---|---|
| Choose or change a technology | The `stack` skill, in `.agents/skills/stack/SKILL.md`. It installs nothing |
| Install the base of the stack, or one technology that is already chosen | The `stack-install` skill, in `.agents/skills/stack-install/SKILL.md` |

Install only when the user asks for it. Choosing is not asking for that.

The `stack-install` skill also says how to choose the version, which lines to add to
`.gitignore`, and how to join the files of an installer with the ones of this project.
