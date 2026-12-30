---
name: code-quality
description: Good practices for writing code that is easy to read, change, and trust, including SOLID, DRY, simplicity, failing fast, names, comments, and when to create a function or divide a file, with ESLint and Prettier to check them. Use before writing, changing, or reviewing code in any language, when naming something, when cleaning code, or when setting up or running the linter or the formatter.
license: MIT
compatibility: The rules work with any language and any AI agent. The included configuration needs ESLint 9.35 or later, and Prettier 3.
metadata:
  author: KinsuLabs
  version: "1.3"
---

# Code quality rules

Goal: code that another person understands the first time, and changes without breaking something else.

**A tool checks first.** Do not spend effort on what ESLint and Prettier already review. Use your attention
for what they cannot see: the rules below.

## Before you write
1. **Search first.** Look for a function, a component, a type, or a constant that already does it. Use it or
   extend it before you create another one.
2. **Follow the project.** Read a similar file, and use its order, names, and libraries. `RULES.md` wins over this
   skill, and what the project already does wins over your preference.
3. **Change only what the task needs.** If you see another problem, tell the user, and do not fix it in the
   same change.

## Rules
1. **One responsibility.** Each function, class, and file has one reason to change. If you need "and" to say
   what it does, divide it. Keep the screen, the business rules, and the access to data in different places.
   If a result changes what the user can do or pays, the backend calculates it. If it only changes how it
   looks, the frontend does it.
   The number of lines never decides: `references/principles.md` says when to create a function and when not to.
2. **SOLID, when there is a real need.** Do not add a class, an interface, or a layer only to follow a
   principle. `references/principles.md` has the question that each principle asks.
3. **DRY: each rule lives in one place.** A price, a limit, a validation, or a permission written twice will be
   different one day, so join it now. If two pieces only look alike, wait for the third one.
4. **The simplest thing that works.** If one or two lines solve it, write one or two lines. Follow the patterns that the
   project already has, and do not add options, layers, files, or packages for a future that nobody asked for. Simple
   does not mean incomplete: it never leaves out something of the plan, a validation, a permission, or an error. It does not mean a
   patch either: correct the cause. `references/principles.md` has the steps and examples.
5. **Fail fast.** Check the data where it enters, and stop with a clear error. Never hide one: no empty `catch`,
   no invented value to continue, and no success message when something failed. When you add information to an
   error, keep its original cause.
6. **Names that explain.** Say what it is or what it does: `daysUntilExpiry`, not `d` or `data2`. Functions start
   with a verb, and yes-or-no values with `is`, `has`, or `can`. No abbreviations that a new person would not know.
7. **No unexplained values.** Give a name to a number or a text with a meaning, such as `MAX_LOGIN_ATTEMPTS`.
8. **Leave early.** Handle the errors and the special cases first and return, instead of putting conditions
   inside conditions.
9. **No surprises.** A function does what its name says. It does not change what it receives, and one that
   answers a question does not save anything.
10. **Precise types.** Do not turn off the types with `any`, `as`, or `!` to silence an error. Data from
    outside is unknown until you check it.
11. **Comments say why,** not what. If the code needs a comment to be understood, first try to write it better.
12. **Leave nothing dead.** No unused code, code inside comments, forgotten `console.log`, or `TODO` without a task.

## How to write the names
| In JavaScript and TypeScript | Style | Example |
|---|---|---|
| Classes, types, interfaces, enums, and React components | `PascalCase` | `InvoiceService` |
| Variables, functions, methods, and parameters | `camelCase` | `calculateTotal` |
| Constants with a fixed value, for the whole module | `UPPER_CASE` | `MAX_RETRIES` |

For files and for other languages, read `references/names.md`. The `language` skill decides in which language
they are written and how the addresses (URLs) are named, and `database` owns the tables.

## Before you show the change
1. Run the linter and the formatter of the project, only on your files if you can, and correct what they find.
   With the configuration of this skill, they are `npm run lint` and `npm run format`.
2. **Never silence a rule to finish.** If one is wrong in a special case, disable it only in that line, with the
   reason, and say it in the final message: `// eslint-disable-next-line <rule> -- <reason>`. Changing the
   configuration needs a yes from the user.
3. Read your complete change once, as if another person wrote it. Look for the rules above, and remove each new file, function,
   option, or package that the task does not need. When the task is complete,
   `final-audit` reviews it again.

If a JavaScript or TypeScript project has no linter, do not install it in the middle of another task. Offer
it once, in the final message. When the user accepts, follow `references/linter.md`. If they say no, write it in
`docs/DECISIONS.md`, as `tracking` says, and do not offer it again.

## References
Open one only when you need it:

| File | When |
|---|---|
| `references/principles.md` | You are dividing or joining code, not sure if something needs its own function, file, class, or interface, or your solution is bigger than the problem |
| `references/names.md` | You are naming files, or writing in a language other than JavaScript or TypeScript |
| `references/linter.md` | You are installing, changing, or correcting ESLint or Prettier |
