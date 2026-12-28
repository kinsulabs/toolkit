---
name: tests
description: Rules to write tests that can be trusted and to decide when they run. Covers unit, integration, contract, and E2E tests, their use for smoke, regression, acceptance, load, and security, zero tolerance for unstable (flaky) tests, the report of the tests of each task, and the automatic runs in GitHub. Use before writing, changing, running, or reviewing a test, when a test fails or only fails sometimes, when preparing the test tools or their GitHub checks, or when the tests are slow.
license: MIT
compatibility: The rules work with any language and any AI agent. The included files are for Vitest, Playwright, ESLint, and GitHub Actions.
metadata:
  author: KinsuLabs
  version: "1.0"
---

# Test rules

Goal: when the tests pass, the product works, and when one fails, something is really broken. The user decides when they
run on their computer.

```
plan (which tests) -> write them with the code, without running -> final message with the report
     -> the user says yes -> run -> pull request (GitHub runs them alone) -> the plan keeps the report
```

## 1. When they run
**On the computer, only when the user authorizes it.** On GitHub, by themselves. They are two different things:

| Where | What runs | Who starts it | What it blocks |
|---|---|---|---|
| While you build | **No tests.** Only types and lint | You | Nothing |
| Before each commit | Format and lint of the changed files, in less than 10 seconds. Never tests | A Git hook | The commit |
| When the user authorizes | Section 2 | The user | The pull request |
| Each push to an open pull request | Lint, types, unit, integration, and the critical E2E tests, in less than 10 minutes | GitHub | The merge |
| After a merge into `development` | The same, on the joined code | GitHub | Nothing. It warns |
| Pull request to `staging` or `main` | Everything, with every E2E test | GitHub | The merge, and so the publication |
| After publishing in `staging` | Smoke, and every E2E test | GitHub | Moving to `main` |
| After publishing in production | Smoke that changes no data, in 1 or 2 minutes | GitHub | It starts the way back |
| Each night | Everything, in several browsers, with another order, and the security checks | GitHub | Nothing. It warns |
| Before a big release | Load | The user | It depends on the result |

- **What counts as authorization:** the user confirms the work after the final message of `tracking`, or asks for the tests with their
  words. The yes to the plan is not enough, with one exception: a bug, below.
- **What that yes covers:** section 2 once, and repeating only the tests that failed while you correct them, up to two times.
- **What it does not cover:** a later change, even a small one. Update its tests, say that they were not run again, and
  ask, or let the pull request run them.
- Never leave a mode that stays watching, and never put tests in a Git hook.
- **Do not open a browser.** The authorized E2E tests run hidden. Do not use `--headed`, `--ui`, `--debug`, `codegen`, or the report
  in the browser, unless the user asks for it. Looking at the page is the work of the user.
- If the project has no repository on GitHub, only the rows of the computer exist.

**The test of a bug** must fail before the correction, or nobody knows if it checks anything. So when you show the cause and the
plan, ask for it there: "With your yes, I will run only this test, once, to see it fail". That yes authorizes that single run, and nothing else.
If the user does not want it, write "not seen failing" in the report.

## 2. After the yes
1. The unit, integration, and contract tests, all together, once. They take seconds.
2. The new or changed E2E tests, **three times**: `npx playwright test <files> --repeat-each=3`. One that fails only once is
   already unstable, and section 5 applies.
3. The other E2E tests: if the pull request runs them, leave them to it. If not, run all of them once.

If something fails, follow the table of section 7 of `tracking`. Run again only what failed.

## 3. Which test to write
**Choose the lowest level that can find the error.** The higher it is, the slower and the more unstable.

| Type | What it proves | File | Around |
|---|---|---|---|
| Unit | One rule or calculation, without a database or network | `price.test.ts`, next to the code | 70% |
| Integration | Our parts together: the server with a real database, permissions, a form with its validation | `orders.integration.test.ts` | 20% |
| Contract | Both sides of a connection expect the same data: our frontend and our API, or our code and an external service | `stripe.contract.test.ts` | Inside the 20% |
| E2E | A person completes a task in the real application, in a browser | `e2e/checkout.spec.ts` | 10% |

The percentages are a guide, not a rule. Never add or delete a test to reach them.

**The minimum for each feature:**
- [ ] One E2E test of its main path. If the most important error changes what the person does, another one.
- [ ] One test for each criterion of the plan that a tool can check. It is the acceptance test.
- [ ] The limits and the errors: empty, zero, the maximum, one more than the maximum, repeated, without permission, and another service
      that does not answer.
- [ ] The security tests, if it touches data, access, money, files, or messages: `references/security-and-load.md`.

If several E2E tests check the same form, leave one or two and move the rest to a lower level. An improvement updates the tests that
exist before it adds others. A minimal change only updates the ones that repeat the value. In every bug, write its test first.

## 4. What each run looks for
These are not other types of test. They are reasons to run the same ones:

| Run | Question | How to choose them |
|---|---|---|
| Smoke | Is it alive? | E2E with the tag `@smoke`: five or fewer, and they only read |
| Critical | Does what we cannot lose work: entering, paying, the main action? | E2E with the tag `@critical` |
| Acceptance | Does it do what the plan asked? | The tests named in the report of the task |
| Regression | Does the old part still work? | All of them |
| Security | Can someone do what they should not? | `*.security.test.ts`, and E2E with the tag `@security` |
| Load | Does it hold many people? | `references/security-and-load.md` |

## 5. Zero unstable tests
An unstable (flaky) test passes and fails with the same code. One is enough for people to stop believing all of them.

**The same result, always.** A test never depends on something that changes between two runs:

| It changes | Do this |
|---|---|
| The date and the hour | Fix the clock, with its time zone |
| Random values and IDs | Write them. If they must be unique, build them from the ID of the test |
| The order of a list | Order it in the query, or compare without order. **It is the most common error of AI** |
| How long something takes | Wait for a concrete result. Never `sleep(5000)` or `waitForTimeout` |
| Another test | Each one creates its own data, and passes alone and in any order |
| The internet and external services | Replace them at the border |
| The language, the time zone, the decimals of the computer | Fix them in the configuration |

- `assets/eslint.tests.mjs` finds most of these **without running the tests**. Use it while you build.
- Do not copy the style of an old test without checking it against this table: unstable tests are copied that way.
- **Never repeat a test until it passes, raise a waiting time, or accept a second attempt as good.** The configuration fails the run
  even if the second attempt passes.
- **If one appears,** read `references/unstable-tests.md`. In the tests of your task, find the cause before the pull request.

## 6. How to write them
Read `references/writing.md` before the first one of a task, and `references/e2e.md` for the browser. In short:
1. **Test what a person or another part notices,** not how it is built. If you reorganize the code and the result is the same,
   the test must not break.
2. **Prepare, act, check.** One behavior in each test, without conditions or loops.
3. **The name says the case and the result:** `rejects the payment when the card is expired`. Its language is the one of the code.
4. **Replace only what is not yours,** such as Stripe or the email service. Never your own rules, and never the thing that you
   are checking.
5. **The expected value comes from the plan,** not from what the code returned. If you copy the result of the code, the test proves nothing.
6. **Ask of each one:** if someone breaks this rule, will it fail? If not, delete it or correct it.
7. **Coverage is a clue, not a goal.** Use it to find forgotten cases. Do not make a percentage required.

## 7. The report
The user must know which tests exist and what each one proves. One row for each file, never only a number, in their language:

<example>
**Tests:** 4 files, 14 tests. Written, not run yet.

| File | Type | What it proves | Result |
|---|---|---|---|
| `lib/auth/reset.test.ts` | Unit | The link expires after one hour, and works only once | Not run |
| `lib/auth/reset.integration.test.ts` | Integration | The new password is saved, and the other sessions close | Not run |
| `lib/auth/reset.security.test.ts` | Security | Nobody can use the link of another person, and there is a limit of attempts | Not run |
| `e2e/password-reset.spec.ts` | E2E, critical | A person recovers their account from the email to the sign in | Not run |

**Without a test:** how the email looks in Outlook. It needs a person.
</example>

- It goes in the **final message** of `tracking`, and in the **plan file**, in "Which tests cover it?", with the final result.
- **Result** is only one of these: Not run, Passes, Fails, or Unstable. Add the ones that were changed or deleted, and why.
- Always say what has no test. Never write "Passes" for one that you did not run.

## 8. What to read
| When | Read |
|---|---|
| Writing or reviewing unit, integration, or contract tests | `references/writing.md` |
| Writing or reviewing E2E tests | `references/e2e.md` |
| A test fails only sometimes, or someone wants to set one apart | `references/unstable-tests.md` |
| The task has security tests, or the user asks for load | `references/security-and-load.md` |
| Preparing the tools, the GitHub runs, or making them faster | `references/setup-and-github.md` |

## Related skills
| Topic | Skill | If you cannot find it |
|---|---|---|
| The confirmation, what to do when a test fails, the final message, the plan file | `tracking` | Ask before running, and before correcting |
| Finding the cause of an error | `debug` | Explain the cause before you correct it |
| Machines, prices, cache, and required checks of GitHub | `workflow` | Use the cheapest standard machine |
| What to attack, and how to protect it | `security` | Try with two accounts and without a session |
| The speed that the product must have | `performance` | Ask for the maximum time |
| Local database | `docker` | Use a separate database, never the one with real data |

If "Tests" in `PROJECT.md` says that there is no tool, do not install one. Say in the final message that the task has no tests.

## Before the final message
- [ ] Each criterion and each feature of the task has its test, or the report says why not.
- [ ] Nothing in the tests depends on the hour, chance, order, the internet, or another test. Lint passes.
- [ ] No test is skipped, weaker, or alone (`only`).
- [ ] The report is complete, and says "Not run".

Sources:
- https://testing.googleblog.com/2017/04/where-do-our-flaky-tests-come-from.html (0.5% of the small tests and 14% of the large ones were unstable in one week)
- https://testing.googleblog.com/2015/04/just-say-no-to-more-end-to-end-tests.html (70/20/10)
- https://abseil.io/resources/swe-book/html/ch11.html and https://abseil.io/resources/swe-book/html/ch12.html
- https://martinfowler.com/bliki/TestCoverage.html
- https://arxiv.org/abs/2601.08998 (63% of the unstable tests written by AI trusted an order that nobody guarantees. Only tests of databases)
