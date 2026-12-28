# shadcn/ui

Follow the cycle of the `stack-install` skill. This guide only has what is specific to shadcn/ui.
Tested on 2026-12-26 with `shadcn` 4.24.1 and Next.js 16.5.3, on Linux and on Windows. On Windows,
only with the application in the root.

## Needs
- Next.js installed, with Tailwind CSS and an import shortcut. If it is not, install it first.
- The package is `shadcn`, from https://github.com/shadcn-ui/ui. The old name, `shadcn-ui`, is no
  longer used.
- Access to `ui.shadcn.com`, because the components are downloaded from there.

shadcn/ui is not a closed library. It copies the code of each component into the project, and the
user can change it. Say it to a beginner.

## Questions
| # | Ask | Recommend | Tell the user |
|---|---|---|---|
| 1 | Which base for the components? Base UI, Radix UI, React Aria, or UI SDK | Base UI | It is the invisible part: keyboard, focus, and accessibility. Base UI is the default, and Radix UI is still supported. Changing it later means installing the components again |
| 2 | Which style? | Nova | It decides the shapes, the spacing, the icons, and the font. The colors can be changed at any time, but the style cannot be changed later without starting again. See "Styles" |
| 3 | Show the hand pointer over the buttons? | No | It is only a detail of the look, and it can be changed later |
| 4 | Which components do you want to start with? | Only `button` | The others are added when a screen needs them, so the project does not keep code that nobody uses |

### Styles
| Style | Icons and font |
|---|---|
| Nova | Lucide, Geist |
| Vega | Lucide, Inter |
| Maia | Hugeicons, Figtree |
| Lyra | Phosphor, JetBrains Mono |
| Mira | Hugeicons, Inter |
| Luma | Lucide, Inter |
| Sera | Lucide, Noto Sans and Playfair Display |

To see them before choosing, the user opens https://ui.shadcn.com/create. There they can also make
their own style, with their colors, and copy its code. Use that code as the value of `--preset`.
Check the list with the official page, because it changes.

## Already decided
| Value | Reason |
|---|---|
| CSS variables for the colors | One place to change the whole look. It cannot be changed later |
| Right-to-left languages | Only with a language such as Arabic or Hebrew in "Product text": use `--rtl` instead of `--no-rtl` |
| No monorepo of shadcn/ui | The project already has its structure |

## Install
**Always write `--base` and `--preset`.** Without them, the installer stops at a question, even
with `--yes`, and finishes without an error and without installing anything.

1. Prepare it:
   ```
   npx shadcn@<version> init --base base --preset nova --no-rtl --no-pointer --css-variables --yes
   ```
   Here `--yes` only accepts writing the files of the plan. Never add `--force`.
   For an application in `apps/web`, add `-c apps/web --no-monorepo`.
2. From here, use the copy that is now in the project. See what a component will create, and then
   add it:
   ```
   npx --no -- shadcn add button --dry-run
   npx --no -- shadcn add button --yes
   ```
   Never use `--overwrite`: it erases the changes that the user made in a component.

## Adjust
1. **The font.** `globals.css` now has `--font-sans: var(--font-sans);`, so a font in `layout.tsx`
   must be named `--font-sans`. Most styles add theirs. With Nova, the installer leaves the font of
   Next.js as `--font-geist-sans`, and the page shows Times New Roman. The build does not warn about
   it. If no font in `layout.tsx` has `variable: "--font-sans"`, change `--font-geist-sans` to
   `--font-sans`. If one already has it, change nothing.
2. **The documents.** Check that the `@source not` line of the Next.js guide is still in
   `globals.css`.

## Check
| Check | Expected |
|---|---|
| `npx --no -- shadcn info` | It shows the base, the style, and the component. For `apps/web`, add `-c apps/web` |
| `components.json`, `lib/utils.ts`, and `components/ui/button.tsx` exist | Yes. A finished command is not enough |
| The build, the types, and the linter, as in the Next.js guide | No errors |
| A temporary page `app/ui-check/page.tsx` that shows the button | It answers with code 200, and its HTML has the button with its classes. Request it from the terminal |

## The user tries it
You already checked the button in `app/ui-check/`. Delete that folder when its check passes, before the
commit. If the user wants a button in a real page, that is a new task.

In the final message, add to the steps of Next.js: the sample page now uses the font of the chosen
style, and the components are in `components/ui/`.

In that message, also tell them about the dark mode: before, the page followed the setting of the computer. Now it is
light, until someone adds a way to change it with the `dark` class.

## In the computer
It installs no programs and saves no settings. npm keeps copies of the packages in its cache.

New dependencies in the project: the base, `shadcn`, `cn`, `class-variance-authority`,
`tw-animate-css`, and the icons.

## Official pages
- https://ui.shadcn.com/docs/installation/next
- https://ui.shadcn.com/docs/cli
- https://ui.shadcn.com/docs/components-json
- https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default
