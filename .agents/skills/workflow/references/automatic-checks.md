# Automatic checks in GitHub

Goal: each pull request is checked in a few minutes, on the cheapest machine that works. The files run in GitHub Actions.

Which tests run in each moment, and the files for each night and for after publishing, are in `references/setup-and-github.md` of the
`tests` skill.

## When to create them
Propose it once, after the base of the stack is installed, if the project has a repository on GitHub and at least one
of these: lint, format, tests, or build. It is its own task, with a `chore/` branch. If the user says no, write it in
`docs/DECISIONS.md`, as `tracking` says, and do not offer it again.

1. Copy `setup/templates/checks.yml` and `setup/templates/cache.yml` to `.github/workflows/`. The first one checks each
   pull request. The second one runs after each merge into `development`, saves the cache, and tests the joined code.
2. Leave only what the project has:
   - The steps whose command exists. Remove the others, such as the tests when the project has no test tool. Write the
     command of its tool. It must also pass while there are no tests yet, as the template does with Vitest.
   - The long-lived branches of `PROJECT.md`, and the version of Node.js and the package manager of the project.
   - The build cache is for Next.js. Without Next.js, remove its step in both files. If the project does not build
     anything and has no tests, do not create `cache.yml`.
3. If the build needs variables, write invented values in the file. Never a real key.
4. In the first pull request, check with `gh pr checks` that everything ran, and look at the times with
   `gh run view <id>`. The first runs are slower, because there is no cache until the first merge.
5. When `checks.yml` is in **all** the long-lived branches, propose making "Checks" required, if the plan of GitHub
   allows it, as "Branch protections" in `setup/github.md` says. Before that, a pull request
   to a branch without the file would wait forever. Add this rule to the ruleset "Long-lived branches":
   ```json
   {
     "type": "required_status_checks",
     "parameters": {
       "strict_required_status_checks_policy": false,
       "required_status_checks": [{ "context": "Checks" }]
     }
   }
   ```

## Rules for speed
- **Everything at the same time.** A step waits for another one only if it uses its result, such as the browser tests,
  which need the build and go after `parallel`. `parallel` runs steps together in one machine, with one installation. If
  one of them fails, the job fails.
- **First one machine, then several.** Each job starts from zero: it downloads the project and installs again, and GitHub
  charges complete minutes. Four jobs of 20 seconds cost four minutes. One job with the four together costs one
  or two.
- **Use the cache.** A pull request can read the cache of `development`, but not the one of another pull request. That is
  why `cache.yml` exists. Never save `node_modules`, keys, or `.env` in it.
- **Do not repeat work.** `next build` already checks the types, so do not add `tsc`.
- **A new push cancels the old run,** and `timeout-minutes` stops one that hangs. Without it, the limit is 6 hours.
- **A change that has only documents** finishes in seconds. The condition is in the steps, not in `paths`, because
  GitHub leaves a required check waiting forever when it skips the complete workflow.

## Rules for cost
| Machine | `runs-on` | Price per minute | Use it for |
|---|---|---|---|
| Linux, 1 core | `ubuntu-slim` | $0.002 | Small jobs without installation, such as moving a task. Limit of 15 minutes |
| **Linux, standard** | `ubuntu-latest` | $0.006 | **Everything else** |
| Windows, standard | `windows-latest` | $0.010 | Only if the product runs on Windows |
| macOS, standard | `macos-latest` | $0.062 | Only for iPhone, iPad, or Mac applications |
| Larger machines | A name that the organization chose | From $0.005 to $0.552 | Never without a yes. They are paid also in public repositories |

- These prices are of December 2026. Check the official page before you give a number to the user.
- **Public repositories** do not pay for the standard machines.
- **Private repositories** have an amount each month: $12 in Free, which is about 2,000 minutes of standard Linux, and
  $18 in Pro and Team. Without a payment method, GitHub stops the checks when it ends, and a required check blocks the
  merges. With one, propose a budget to the user.
- **Look for an expensive machine** when you create or review a workflow: `git grep -n "runs-on" -- .github/workflows`. If a
  name is not one of the first four rows, or its version such as `ubuntu-24.04`, explain its price and propose
  `ubuntu-latest`.

## If it is slow
The goal is less than 5 minutes, and never more than 10. Read the times of the last runs, and work only on the
slowest step, in this order:

1. **Check the cache.** The log of the run says if it was found. If not, look at the last run of `cache.yml`.
2. **Use the same machine better.** Playwright recommends one browser at a time (`workers: 1`) for stable tests. Try `2`. If tests start to
   fail only sometimes, go back to `1`.
3. **If the tests are the slowest part,** follow "If they are slow" in `setup-and-github.md` of `tests` before you pay for more machines.
4. **Divide the slowest part** in two machines, and then in more only if it helps. Show the user the time and the
   minutes of each option first.
5. **A larger machine** is the last option, and needs a yes.

To divide it, `checks.yml` has three jobs. The last one keeps the name "Checks", so the protection does not change:

```yaml
jobs:
  code:
    name: Code
    # Everything that the job `checks` had, without the E2E tests: the same condition, machine, time limit, and steps.

  browser:
    name: Browser ${{ matrix.part }} of 2
    if: ${{ !github.event.pull_request.draft }}
    runs-on: ubuntu-latest
    timeout-minutes: 15
    strategy:
      matrix:
        part: [1, 2]
    steps:
      # The same steps as `code`, up to the build cache. Then, with the same `if`:
      - run: npm run build
      # The step "E2E tests" of `checks`, with `--shard=${{ matrix.part }}/2` in each `npx playwright test`.

  checks:
    name: Checks
    needs: [code, browser]
    if: ${{ always() && !github.event.pull_request.draft }}
    runs-on: ubuntu-slim
    timeout-minutes: 5
    steps:
      - if: ${{ contains(needs.*.result, 'failure') || contains(needs.*.result, 'cancelled') || contains(needs.*.result, 'skipped') }}
        run: exit 1
```

- `code` and `browser` run at the same time. Each part builds with the cache, which is faster than waiting for the build
  of another job.
- Without `always()`, GitHub skips the last job when another one fails, and accepts it as correct.
- Install only the browser that the tests use. Playwright does not recommend saving the browsers in the cache.

## With `apps/web` and `apps/api`
- There is one installation, in the root. The path of the cache is `apps/web/.next/cache`.
- Run lint, tests, and build of each application as separate steps of `parallel`, such as `npm run build -w web`.
- When both together pass 5 minutes, check only what changed. In the step "Look for changes", add one output for each application:
  `web` is `true` if something changed outside `apps/api/` and the documents, and `api` if something changed outside
  `apps/web/` and the documents. So a change in the root checks both. If one application imports from the other, do not
  divide them.

## Security
- `permissions: contents: read`, and nothing else. Never use `pull_request_target` to run the code of a pull request.
- Write each action with its complete commit and its version in a comment, as in the templates. To update one, look for the
  commit of the new version in its official repository, and wait 7 days, as `terminal` says for packages.
- Do not add an action from another author for something that a command can do.

Official pages:
- https://docs.github.com/en/billing/reference/actions-runner-pricing
- https://docs.github.com/en/billing/concepts/product-billing/github-actions
- https://docs.github.com/en/actions/reference/workflows-and-actions/dependency-caching
- https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax
- https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks
- https://docs.github.com/en/actions/reference/security/secure-use
- https://nextjs.org/docs/app/guides/ci-build-caching
- https://playwright.dev/docs/ci
- https://martinfowler.com/articles/continuousIntegration.html (the limit of 10 minutes)
