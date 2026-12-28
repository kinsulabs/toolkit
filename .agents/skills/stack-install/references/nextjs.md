# Next.js

Follow the cycle of the `stack-install` skill. This guide only has what is specific to Next.js.
Tested on 2026-12-26 with `create-next-app` 16.5.3 and npm, on Linux with Node.js 22, and on
Windows with Node.js 24.

## Needs
- Node.js 20.9 or later. The project already asks for 22.12, so keep that one.
- The package is `create-next-app`, from https://github.com/vercel/next.js.

## Questions
| # | Ask | Recommend | Tell the user |
|---|---|---|---|
| 1 | Where should the application live inside the project? | See "Location" | Moving it later means changing paths and the hosting |
| 2 | What is the name of the project? | A short one, from "What we are building" | It goes in `package.json`, in lowercase, with hyphens. Skip it if it is not `my-project` anymore |
| 3 | TypeScript or JavaScript? | TypeScript | It finds many mistakes before the application runs. It is hard to change later |
| 4 | Which linter? ESLint, Biome, or none | ESLint | It warns about mistakes in the code. ESLint has all the rules of Next.js, and the toolkit adds its own at the end of the installation. Biome is faster and also formats, but it does not use the rules of the toolkit |
| 5 | Put the code inside a `src/` folder? | No | It is only a matter of order: with `src/`, the code is separate from the configuration |
| 6 | Turn on Cache Components? | Yes | Pages show their fixed part at once, and the rest when it is ready. In exchange, Next.js asks you to say what to show while the data loads. It is the default, and the next major version will always have it |
| 7 | Turn on React Compiler? | No | It avoids repeated work in the screen by itself, but the build is slower. It can be added later |
| 8 | Which shortcut for the imports? | `@/*` | Files are imported as `@/components/...`. shadcn/ui also uses it |
| 9 | Let Next.js write instructions for AI agents in `AGENTS.md`? | Yes | They tell the agent to read the documentation of the installed version, instead of its memory. Next.js updates that block each time the server starts |
| 10 | Let agents prepare reports about problems with Next.js? | No | It is experimental. The agent opens a form in the browser, and nothing is sent until the user presses the button |

### Location
"Location" means a folder of this project. The rules and the skills only work inside it.

| Case | Recommend | Why |
|---|---|---|
| "Backend" is Next.js, or there is no backend | The root | One application, with the shortest paths |
| "Backend" is another project, such as NestJS | `apps/web`, and later `apps/api` | Each one has its own dependencies, and both share the same repository and rules |

Other options: another folder, with a name in lowercase.

## Already decided
| Value | Reason |
|---|---|
| App Router | It is the current one, and new features are made for it |
| Tailwind CSS | shadcn/ui needs it. If "UI library" is not shadcn/ui, ask, and recommend yes |
| npm | It is the one of the project |
| Turbopack | It is the default. Do not offer Rspack unless the user asks |
| The sample page | It lets the user see that it works. The first task replaces it |

## Install
Write all the options, also the ones that match the default. Replace the ones that the user
changed: `--js`, `--biome` or `--no-linter`, `--src-dir`, `--no-cache-components`,
`--react-compiler`, `--no-tailwind`, `--no-agents-md`, or `--agent-feedback`.

### In the root
The installer refuses a folder with files, and it is right. Create it in a temporary folder:

1. Check that `nextjs-temp` does not exist, and run:
   ```
   npx create-next-app@<version> nextjs-temp --ts --app --tailwind --eslint --no-src-dir --cache-components --no-react-compiler --import-alias "@/*" --agents-md --no-agent-feedback --use-npm --disable-git --skip-install
   ```
2. Join the result:

   | In `nextjs-temp` | What to do |
   |---|---|
   | `app/` or `src/`, `public/`, `next.config.ts`, `tsconfig.json`, and the file of the linter | Move them to the root. First check that none of them exists there. If one does, stop and ask |
   | `package.json` | Copy its `dependencies`, `devDependencies`, and `scripts` to the one in the root. Do not copy the name or the version. If a script already exists, ask |
   | `.gitignore` | Add these lines to the one in the root: `.next/`, `out/`, `build/`, `next-env.d.ts`, `*.tsbuildinfo`, `coverage/`, and `.vercel/` |
   | `README.md`, `AGENTS.md`, `next-env.d.ts` | Do not copy them. Next.js writes its block in the `AGENTS.md` of the root when the server starts |

3. Compare the two folders, and check that nothing is missing. Then delete `nextjs-temp`. You
   created it in this item, so the yes to the plan covers it.
4. Run `npm install` in the root.

### In its own folder
1. Check that the dependencies of the root are installed, with `npm ls husky`. If they are not, run
   `npm ci`. Without them, the installer fails, because npm runs Husky and does not find it. Then
   add `"workspaces": ["apps/*"]` to the `package.json` of the root, so there is only one lockfile.
2. Check that `apps/web` is empty or does not exist, and create the folder `apps`. If it does not
   exist, the installer fails and says that you do not have permission. Then run the same command
   with `apps/web` instead of `nextjs-temp`, and without `--skip-install`.
3. Move the lines of `apps/web/.gitignore` to the root, as the table above says, and delete that
   file. Delete `apps/web/README.md`. Both came from the installer.
4. Keep `apps/web/AGENTS.md`, because Next.js updates it there. Add `apps/web/CLAUDE.md` with one
   line: `@AGENTS.md`.
5. Run the commands from the root with `-w web`, such as `npm run dev -w web`.

## Adjust
1. **Tailwind must not read the documents.** It looks for class names in every text file, also in
   the Markdown ones. An example inside a document can break the build. In `globals.css`, below
   `@import "tailwindcss";`, add this line. The path starts at the folder of that file:
   ```css
   @source not "../**/*.md";
   ```
   With `src/`, use `../../**/*.md`. In `apps/web` it is not necessary.
2. **The linter must not read other folders.** Without this, ESLint also checks the worktrees of other
   agents. In the root, add to `globalIgnores` in `eslint.config.mjs`:
   ```js
   ".agents/**",
   ".claude/**",
   ".worktrees/**",
   "commitlint.config.mjs",
   ```
   With Biome, add `"!.agents"`, `"!.claude"`, `"!.github"`, `"!setup"`, and
   `"!commitlint.config.mjs"` to `files.includes` in `biome.json`, and format that file with
   `npx --no -- biome format --write biome.json`. Without it, Biome reports errors in the files of
   the template.
3. **Node.js types.** The installer writes `"@types/node": "^20"`. Change it to the major version
   of `engines`, such as `^22`, and install again.
4. **Language and title.** In `layout.tsx`, set `lang` to the main language of "Product text", and
   write the name of the project in `title` and `description`. If the project uses next-intl,
   leave `lang` for that installation.
5. **If the user said no to question 9,** also set `agentRules: false` in `next.config.ts`.
   Without it, Next.js writes the block anyway.

## Check
| Check | Expected |
|---|---|
| `npm ls next` | The version of the plan |
| `npm run build` | It ends with the list of routes |
| `npx --no -- tsc --noEmit` | No errors. Run it after the build, in the folder of the application |
| `npm run lint` | No errors. Skip it if the user chose no linter |
| Start the server as `workflow` says, request the address from the terminal, such as with `curl`, and stop it | It answers with code 200 |
| `git diff AGENTS.md` | Only the blocks of Next.js are new, at the end. The rest is the same |

Next.js also adds a block about upgrades. It only shows a reminder when there is a security
problem. Tell the user about each reminder, and never upgrade without a yes.

## The user tries it
These steps go in the final message, not after this item.

1. Run `npm run dev` in the folder of the project. In its own folder, `npm run dev -w web`.
2. Open http://localhost:3000, or the address that the terminal shows if that port is taken.
3. Change a text in `page.tsx` and save. The page changes by itself.

## In the computer
It installs no programs. It writes outside the project, and the plan must say it:
- `create-next-app` saves the chosen options, to propose them the next time.
- Next.js saves its telemetry settings. It sends anonymous usage data, such as the version, the
  commands, and the type of computer, but not the code or the names of the files. To turn it off:
  `npx --no -- next telemetry disable`. It applies to all the projects of that computer, so offer
  it, and run it only with a yes.
- npm saves copies of the packages in its cache.

On Linux, the first two are in `~/.config/create-next-app-nodejs/` and `~/.config/nextjs-nodejs/`.
On Windows, in `%APPDATA%\create-next-app-nodejs\` and `%APPDATA%\nextjs-nodejs\`. macOS uses its
own folder for settings.

## Official pages
- https://nextjs.org/docs/app/getting-started/installation
- https://nextjs.org/docs/app/api-reference/cli/create-next-app
- https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheComponents
- https://nextjs.org/docs/app/guides/ai-agents
- https://nextjs.org/docs/app/api-reference/config/next-config-js/agentFeedback
- https://nextjs.org/docs/app/api-reference/config/next-config-js/agentUpgrade
- https://nextjs.org/telemetry
