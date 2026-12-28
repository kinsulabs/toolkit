# Unstable tests

A test that passes and fails with the same code. There is no "normal" amount: the goal is zero.

## Find the cause
Do not touch the code yet. With the authorization of the user:
1. Repeat only that one: `npx playwright test <file> --repeat-each=10`, or `npx vitest run <file> --repeats=9`.
2. If it always passes alone and fails with the others, another test affects it. Use the order that failed: Vitest prints its number, and
   `TEST_SEED=<number> npx vitest run` repeats it. In PowerShell: `$env:TEST_SEED=<number>; npx vitest run`.
3. Compare a run that passes with one that fails, and look for the first difference.

| Cause | In a study of 161 | Correction that works |
|---|---|---|
| It does not wait well for something | 45% | Wait for the concrete result. A longer `sleep` only hides it |
| Two things at the same time | 20% | Correct the code: many times it is **a real error of the product** |
| It depends on another test | 12% | Create and clean its own data |
| Order of a list, date, chance, network | The rest | The tables of `writing.md` |

**Do not suppose that the test is the problem.** If the product sometimes saves twice, the unstable test found it.

## What to do
| Where | What to do |
|---|---|
| In a test of this task | Correct it before the pull request. It never enters unstable |
| In an old test, and the correction is small and clear | Tell the user, and correct it in its own commit |
| In an old test, and it blocks the work of others | Set it apart, with the steps below |

**Setting one apart** takes it out of what blocks, without losing it. It needs the yes of the user, because until it returns nobody
watches that part:
1. Create a task of type bug, with its owner, what is not protected now, and a date of at most **7 days**.
2. Mark it, with its task in a comment: in Playwright, the tag `@quarantine`. In Vitest, move it to a file `*.quarantine.test.ts`. The files
   of `assets/` already leave both out of the normal runs.
3. It continues running at night, where it does not block.
4. At the end of the date: corrected, written again in a lower level, or deleted. Never extended in silence.

- At most five at the same time. With more, stop new features and correct them.
- **It is only for a test that fails with the same code that passed before.** One that fails always found an error or is out of date:
  follow the table of `tracking`.
- A `@critical` or a security test is not set apart. Correct it now.

Sources:
- Luo and others, "An Empirical Analysis of Flaky Tests", 2014: https://huang.isis.vanderbilt.edu/cs8395/paper/flakytest.pdf (78% were
  unstable since the day they were written)
- https://martinfowler.com/articles/nonDeterminism.html (set them apart with a limit of number and time)
- https://abseil.io/resources/swe-book/html/ch11.html (near 1% of unstable tests, people stop trusting them)
