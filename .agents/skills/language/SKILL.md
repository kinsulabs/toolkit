---
name: language
description: Defines which language to use for code names, comments, commits, pull requests, documentation, the text people see in the product, and its addresses (URLs), which are always in English. Use before writing or translating any of them, when creating or naming a page, a route, or an endpoint, when a project mixes languages, or when the user asks to change the language of something.
license: MIT
metadata:
  author: KinsuLabs
  version: "1.1"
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

The addresses (URLs) of the product are not in the table: they are always in English, as "Addresses" explains.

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

## Addresses (URLs)
**Always in English,** whatever the answers in `PROJECT.md` say, also when the whole product is in another
language. It covers pages, endpoints, and the names of the parameters. The text of the page does not change: the
button says "Iniciar sesión", and it opens `/login`. When a folder or a file creates the address, as in Next.js, its
name is also in English.

1. **Use the short name that everyone knows,** and only one for each thing:

   | Page | Address | Not |
   |---|---|---|
   | Sign in | `/login` | `/sign-in`, `/iniciar-sesion` |
   | Create an account | `/signup` | `/register`, `/sign-up`, `/registro` |
   | Sign out | `/logout` | `/sign-out`, `/cerrar-sesion` |
   | Ask for the link to change the password | `/forgot-password` | `/recover`, `/recuperar` |
   | Write the new password | `/reset-password` | `/new-password` |
   | Settings, prices, contact | `/settings`, `/pricing`, `/contact` | `/configuracion`, `/precios`, `/contacto` |

   For any other page, choose the most common English word in the same way.
2. **Write it in lowercase,** with hyphens between words, and without accents or spaces: `/payment-methods`.
3. **Lists go in plural,** and each record goes inside its list: `/orders`, `/orders/[id]`, `/orders/new`.
4. **Several languages:** the prefix changes, and the words do not: `/es/pricing` and `/fr/pricing`.
5. **What a person wrote is content, not a name.** If the address of an article or a product comes from its title, that
   part keeps the language of the title: `/blog/como-elegir-zapatos`.
6. **Do not change the addresses that a tool or another service decides,** such as `/api/auth/sign-in/email` of Better Auth,
   or the ones of a webhook that is already registered.
7. **An address that people already use is not renamed without a yes.** Say it, and propose a separate task. In it, the
   old page redirects permanently (301 or 308) straight to the new one, for at least one year, and the links in
   menus, emails, the sitemap, and the sign-in providers are updated. An endpoint that others call is not only
   redirected: the `versions` skill says how to change it.

<example>
Settings: code in English, commits in English, documentation in Spanish, product text in
Spanish.

- Function: `calculateTotal()`
- Comment: `// Taxes are added after the discount`
- Commit: `feat(cart): add discount field`
- README: `## Cómo instalar el proyecto`
- Button: `Aplicar descuento`
- Address of the page: `/cart`, not `/carrito`
</example>

## Before finishing
Read the text you wrote again and check each kind against the "Language" table in
`PROJECT.md`. Check that every new address is in English, with the name of the table above if it has one.
