# ESLint and Prettier

ESLint finds mistakes and code that is hard to maintain. Prettier only orders the spaces, the quotes, and the line
breaks. Tested on 2026-12-27 on Linux, with Node.js 22, npm, ESLint 10.17.0, typescript-eslint 8.77.0,
Prettier 3.10.3, Next.js 16.5.3, and NestJS 12.1.0.

The files are in the `assets/` folder of this skill:

| File | How it is used |
|---|---|
| `eslint.rules.mjs` | **Import it, do not copy it.** "update toolkit" keeps it up to date |
| `prettier.config.mjs` | Copy it to the root. From then on, it belongs to the project |
| `prettierignore` | Copy it to the root with the name `.prettierignore` |

## Which case is it
| Case | What to do |
|---|---|
| New project, during "install stack" | Follow the cycle of `stack-install`, with this file as the guide, after the applications |
| Project that already has code | It is a task of maintenance, as `tracking` says. Read "Existing code" too |
| The project chose Biome or another linter | Keep it. Do not install ESLint next to it. Offer to turn on its equivalent rules |
| It is not JavaScript or TypeScript | Propose the tools of the table in `names.md`. The files of this folder do not work there |

## Questions
| # | Ask | Recommend | Tell the user |
|---|---|---|---|
| 1 | Use ESLint and Prettier with the rules of the toolkit? | Yes | They find mistakes before the user does, and the code of every person and every AI looks the same |
| 2 | Only with NestJS: replace Oxlint, which it installs, with ESLint? | Yes | The complete project uses the same rules. Oxlint is faster, but its initial configuration checks much less |

## Install
1. **Look at what exists:** `eslint.config.*`, `.oxlintrc.json`, `biome.json`, `.prettierrc*`, and the scripts `lint` and
   `format`. A `.eslintrc*` file is from an old version that ESLint 10 does not read: propose its official migration first.
2. **Install,** with the versions that `terminal` allows. With several applications, Prettier goes in the root, and
   ESLint in each application:

   | Project | Packages for development |
   |---|---|
   | All | `prettier` |
   | Next.js created with ESLint | Nothing else. It already has what it needs |
   | NestJS, or another one with TypeScript | `eslint`, `@eslint/js`, and `typescript-eslint` |
   | Only JavaScript | `eslint` and `@eslint/js` |

   Before installing, check the version of TypeScript that `typescript-eslint` accepts, with
   `npm view typescript-eslint peerDependencies`. In December 2026 it does not accept TypeScript 7.
3. **Add the rules** to `eslint.config.mjs`, after the ones that exist. The path starts at the folder of that file: `./`
   in the root, and `../../` in `apps/web`.

   Next.js:
   ```js
   import {
     toolkitRules,
     toolkitTypescriptRules,
   } from "./.agents/skills/code-quality/assets/eslint.rules.mjs";

   const eslintConfig = defineConfig([
     ...nextVitals,
     ...nextTs,
     ...toolkitRules,
     ...toolkitTypescriptRules,
     // Here goes the globalIgnores that already existed, and then the exceptions of the project.
   ]);
   ```

   NestJS, and others with TypeScript:
   ```js
   import js from "@eslint/js";
   import { defineConfig, globalIgnores } from "eslint/config";
   import tseslint from "typescript-eslint";
   import {
     toolkitRules,
     toolkitTypescriptRules,
   } from "../../.agents/skills/code-quality/assets/eslint.rules.mjs";

   export default defineConfig([
     js.configs.recommended,
     tseslint.configs.recommended,
     ...toolkitRules,
     ...toolkitTypescriptRules,
     globalIgnores(["dist/**", "coverage/**"]),
   ]);
   ```

   Only JavaScript: the same, without `typescript-eslint` and without `toolkitTypescriptRules`.
4. **NestJS, if they said yes to question 2:** uninstall `oxlint` and `oxlint-tsgolint`, and change its script to
   `"lint": "eslint ."`. Ask for a yes to delete `.oxlintrc.json` and its `.prettierrc`, because the one of the root
   replaces it. Remove its `format` script.
5. **Copy the two files of Prettier** to the root. If the project already has a configuration of Prettier, keep it.
6. **Add the scripts** to the `package.json` of the root:

   | Script | Command |
   |---|---|
   | `format` | `prettier --write .` |
   | `format:check` | `prettier --check .` |
   | `lint`, only if there are several applications | `npm run lint --workspaces --if-present` |

The agent runs them before it shows each change.

### Before each commit
Offer it once, if the project uses Husky. It checks only the files of the commit, takes a few seconds, and stops the commit if something is
wrong. **Never add the tests, the types, or the build to it.**
1. Install `lint-staged` in the root. Look first at the version of Node.js that it needs, with `npm view lint-staged engines`.
2. Create `.husky/pre-commit` with this line: `npx --no -- lint-staged`
3. Add this to the `package.json` of the root:
   ```json
   "lint-staged": {
     "*.{js,jsx,mjs,ts,tsx,mts}": ["prettier --check", "eslint"],
     "*.{css,json,yml,yaml,html}": "prettier --check"
   }
   ```
   With several applications, ESLint is in each one: put this block also in the `package.json` of each application, and leave only
   `prettier --check` in the root.
4. It checks and does not correct, so it never mixes with changes that are not in the commit. If it fails, run `npm run format`, correct what ESLint
   says, and add the files again. Never use `--no-verify`.

## Check
| Check | Expected |
|---|---|
| `npm run lint` | No errors |
| Create a file inside the code with `export const user_name: any = 1;`, run ESLint on it, and delete it | Two errors: `naming-convention` and `no-explicit-any` |
| `npm run format`, and then `npm run format:check` | "All matched files use Prettier code style!", also after a build |
| `git status --short` | No document and no file of the toolkit changed because of the format |
| The build | It still works |

Known cases:
- **`hooks/use-mobile.ts` of shadcn/ui** fails with `react-hooks/set-state-in-effect`, which is a rule of Next.js. Ask for a
  yes to add an exception only for that file.
- **"was not found by the project service"** means that a file is not in any `tsconfig.json`. Include it there. Do not turn off
  the types.

## Existing code
Do not correct the complete project at once, because it mixes with the work of others and can break something.
1. Install, and count the errors with `npm run lint`. Show the number and the most common ones.
2. With a yes, save the ones that already exist: `npx --no -- eslint . --suppress-all`, in the folder of each application. It
   creates `eslint-suppressions.json`, which goes in Git. From then on, only the new errors fail.
3. When a task corrects an old one, run `npx --no -- eslint . --prune-suppressions`. Never run `--suppress-all` again to hide a
   new error.
4. **After "update toolkit",** a new rule can find old errors. Show them, and offer to correct them in their own task, or to
   save only that rule with `--suppress-rule <name>`.
5. The first `npm run format` changes many files. Propose it as a separate task and commit, when there are no open branches.

## What the rules check
| Group | Rules | Why |
|---|---|---|
| Errors that hide | Empty blocks, errors without their cause, promises that nobody waits for, `any`, `==`, cases that a `switch` forgets, `console.log` | The mistake appears here, and not in front of a user |
| Easy to read | `const`, no `var`, no ternary inside another one, no `else` after a `return`, no changed parameters | There is less to remember while reading |
| Easy to follow | Up to 15 different paths in a function (`complexity`), and up to 4 levels of conditions, one inside another (`max-depth`) | They count decisions, not lines. With too many, nobody can review every case |
| Names | The table of `SKILL.md`. What comes from an API or a database can keep its name when you take it apart | Everyone writes the same way |

- **No rule counts lines or parameters.** A tool cannot see if a function does one thing, so the agent decides with
  "When to create a function" in `principles.md`.
- The two limits are a choice of KinsuLabs, not a law. Do not divide a function only to pass: first try to leave early or
  to use a map, and divide it where the responsibility changes. A `switch` counts as one decision.
- Tests and `components/ui/` do not have these two limits. `components/ui/` comes from shadcn/ui.
- **Exceptions of the project** go at the end of its `eslint.config.mjs`, with a yes, and with the reason in a comment:
  ```js
  {
    files: ["src/legacy/**"],
    // It will be replaced in task 40.
    rules: { complexity: "off" },
  },
  ```

## Official pages
- https://eslint.org/docs/latest/use/configure/configuration-files
- https://eslint.org/docs/latest/use/suppressions
- https://typescript-eslint.io/users/configs
- https://typescript-eslint.io/getting-started/typed-linting
- https://prettier.io/docs/option-philosophy
