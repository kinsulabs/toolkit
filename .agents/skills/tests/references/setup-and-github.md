# Tools, GitHub, and speed

Tested on 2026-12-28 on Linux, with Node.js 22, npm, Vitest 5.1.2, Playwright 1.66.1, ESLint 10, and Next.js 16.5.3. The GitHub files
were checked with the reader of GitHub, but they were not run there.

## Prepare the tools
It is part of "install stack", or a task of maintenance in a project that already exists. If the project uses other tools, keep them,
and apply the same ideas.

1. Install what `PROJECT.md` says, with the versions that `terminal` allows: `vitest` and `@playwright/test`. Vitest 5 needs `@types/node` 22 or
   later, and Next.js installs 20.
2. Copy these files of `assets/` to the root, or to the folder of each application. From then on, they belong to the project:

   | File | What it does |
   |---|---|
   | `vitest.config.mts` | Mixes the order, always in the same way, and does not repeat what fails |
   | `vitest.setup.ts` | Stops the calls to the internet, and gives back the clock after each test |
   | `playwright.config.ts` | Fails if a test is unstable, fixes the language and the time zone, and never opens the report |

3. **Import `eslint.tests.mjs`, do not copy it,** after the other rules of the toolkit in `eslint.config.mjs`:
   ```js
   import { toolkitTestRules } from "./.agents/skills/tests/assets/eslint.tests.mjs";
   // ...
     ...toolkitTestRules,
   ```
   It uses the rule `no-restricted-syntax`. If the project already uses it for the tests, join both lists, because the last one wins.
4. Add to `.gitignore`: `test-results/`, `playwright-report/`, `playwright/.auth/`, and `coverage/`.
5. Add the scripts `"test": "vitest run"` and `"test:e2e": "playwright test"`. Never `vitest` alone, because it stays watching.
6. The browser of the tests is a download of its own, `npx playwright install chromium`. Ask first. It does not touch the browser of the user.
7. To check it, ask for the versions and run lint. Do not write an example test.

- The components of React need more: https://nextjs.org/docs/app/guides/testing/vitest
- Without `BASE_URL`, Playwright starts the application with `npm run start`, so build it first. If there is already a server in that port, it uses
  that one: check that it belongs to this folder, or choose another with `PORT`.

## GitHub
| File in `setup/templates/` | When it runs | Required |
|---|---|---|
| `checks.yml` | Each push to a pull request | **Yes** |
| `cache.yml` | After a merge into `development` | No |
| `smoke.yml` | After publishing | No |
| `nightly.yml` | Each night, only if there were commits | No |

Machines, prices, cache, and how to divide the work: `references/automatic-checks.md` of `workflow`. Create `checks.yml` and `cache.yml` first.
Offer the other two once: `nightly.yml` when there are E2E tests, and `smoke.yml` when the project is published. Say how many minutes of GitHub
they can use each month.

1. **Make "Checks" required,** as that file explains, so nobody can merge with a test that fails. If the plan of GitHub does not allow it, the rule is yours:
   never merge in red.
2. **If the integration tests need a database,** add it as a service of the job, with invented values, and apply the migrations before the tests.
3. **`smoke.yml` with Vercel:** if its addresses ask for a sign in, the user creates a "Protection Bypass for Automation" and saves it in the secrets of
   GitHub as `VERCEL_AUTOMATION_BYPASS_SECRET`. With another hosting, start the file at the end of the publication.
4. **Before moving to `main`,** check that the last smoke of `staging` passed: `gh run list --workflow smoke.yml --limit 1`.
5. **The nightly run and `smoke.yml` use the version of the default branch.** GitHub turns off the nightly run of a public repository after 60 days without
   changes.
6. **The report can have what the page showed.** In a public repository, anyone can download it. That is one more reason to use only invented data.

### If the smoke of production fails
**Go back first, and look for the cause later,** as `references/urgent-fixes.md` of `workflow` says.
- Going back changes production, so ask the user when you prepare `smoke.yml`: automatic, or a warning with the exact step for them to confirm?
  Recommend the warning until the smoke tests have been some weeks without a false alarm.
- Never automatic if the version changed the database: the previous code may not understand the new tables.

### If `development` or `main` is in red
**Correcting it goes before any other task,** because it stops everyone. Tell the user as soon as you see it, and propose undoing the last change if the
correction is not quick.

## If they are slow
**Measure first.** Read the times of the last runs with `gh run view <id>`, and separate installing, building, and testing. Many times the problem is not
the tests. Then find the ten slowest: the option `--reporter=json` of Vitest and of Playwright gives the time of each test.

Work only on the biggest part, in this order:
1. **Installing and building:** the cache. Old runs are already cancelled when a new push arrives (`concurrency`).
2. **Fixed waits:** delete them.
3. **Level:** move E2E tests to integration or unit.
4. **Preparation:** create the database once, and undo each test. Sign in once.
5. **Only what changed,** in the pull request to `development`. For Vitest: `npx vitest run --changed HEAD^1`. With several applications, Nx or Turborepo, if
   the project already uses them. It follows the imports, so it can miss something: the complete run at night and before `main` is what covers it.
6. **Divide** the E2E tests in several machines (`--shard=1/2`). It lowers the wait, not the bill. `workflow` has the example.

The goal of time, and the machines, are in "If it is slow" of `automatic-checks.md` in `workflow`.

Sources:
- https://playwright.dev/docs/ci and https://playwright.dev/docs/test-sharding
- https://playwright.dev/docs/test-cli (`--only-changed`, `--fail-on-flaky-tests`)
- https://vitest.dev/config/sequence
- https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows
- https://vercel.com/docs/git/vercel-for-github
- https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/protection-bypass-automation
