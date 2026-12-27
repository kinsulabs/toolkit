---
name: language
description: Defines which language to use for code names, comments, commits, pull requests, documentation, and the text people see in the product. Use before writing or translating any of them, when a project mixes languages, or when the user asks to change the language of something.
license: MIT
metadata:
  author: KinsuLabs
  version: "1.0"
---

# Language rules

Goal: write each kind of text in the language the user chose, so that the project
never mixes languages by accident.

## Project settings
Read the "Language" table in `PROJECT.md`, at the root of the project. It says which
language to use for each kind of text:

- Code names: variables, functions, classes, files, folders, database tables, and
  branches.
- Documentation: the README, guides, and any other document for the people who work on
  the project. It includes the plans, the progress, and the decisions in `docs/`. The text of an
  issue uses the language of the tasks.
- Product text: everything the people who use the product read, such as buttons, error
  messages, and emails.

If an answer is still `[TO FILL]`, or the file is missing, do not guess and do not fill it yourself. Use the language
the project already uses for that kind of text. If there is none, ask only about that
one. To change an answer, use the `project-setup` skill.

## Talking to the user
Reply in the language the user is writing in, even if every setting says something
else. The settings are for the project, not for the conversation.

## Rules
1. **Look at who reads it.** A log message for developers is code. An error message for a
   customer is product text.
2. **Never translate** keywords, commands, flags, library names, commit types such as
   `feat`, or `BREAKING CHANGE`. Quote error messages exactly as they appear.
3. **Keep one language inside each text.** Technical terms with no common translation can
   stay in English.
4. **Do not translate what already exists** unless the user asks. If a file does not
   follow the settings, keep its language while you edit it and tell the user.
   Renaming code can break other parts, so treat it as a separate task.
   The only exception is `PROGRESS.md`, `PROGRESS_ARCHIVE.md`, and `DECISIONS.md`, in `docs/`:
   the first time you write in one of them, translate its titles and its introduction, as the
   `tracking` skill says.
5. **Write each language correctly**, with its accents and signs, and save files as
   UTF-8. The exception is code names and branches: use only plain letters without
   accents, because some tools fail with them.
6. **Product text in several languages:** use the project's translation files, and add
   the new text to every language. Mark the translations you are not sure about in your
   summary. If the project has no translation system, propose one before adding a second
   language.
7. **Leave the instructions for AI agents in English:** `AGENTS.md`, `CLAUDE.md`,
   `PROJECT.md`, `ONBOARDING.md`, `.agents/TOOLKIT.md`, and the files inside `.agents/skills/` and `setup/`.
   Answers written in them, and the rules of `RULES.md`, can be in any language.

<example>
Settings: code in English, commits in English, documentation in Spanish, product text in
Spanish.

- Function: `calculateTotal()`
- Comment: `// Taxes are added after the discount`
- Commit: `feat(cart): add discount field`
- README: `## Cómo instalar el proyecto`
- Button: `Aplicar descuento`
</example>

## Before finishing
Read the text you wrote again and check each kind against the "Language" table in
`PROJECT.md`.
