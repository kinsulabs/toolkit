# Unit, integration, and contract tests

The examples use Vitest. The rules are the same in every language.

## The shape
```ts
test("rejects the payment when the card is expired", () => {
  // Prepare
  vi.useFakeTimers({ now: new Date("2026-03-01T00:00:00Z") });
  const card = buildCard({ expires: "2026-02" });

  // Act
  const result = validateCard(card);

  // Check
  expect(result).toEqual({ ok: false, reason: "expired" });
});
```

- The test shows what matters, such as the date, and `buildCard` fills the rest with fixed values. Repeating a line is better than
  hiding what matters in a helper.
- Several values for the same rule: `test.each`, with one row for each case. No `if` or `for` inside a test.
- Check the exact value: `toBe(1050)`, not `toBeDefined()` or `toBeTruthy()`. For an error, check which one it is.
- Do not save complete pages or objects as a copy to compare (snapshots). Someone will update them without reading.

## The same result, always
| Instead of | Write |
|---|---|
| `new Date()`, `Date.now()` | `vi.useFakeTimers({ now: new Date("2026-01-15T10:00:00Z") })`. If the test waits for a database or a server, add `toFake: ["Date"]`, so only the date stops |
| `Math.random()`, `randomUUID()` | A written value: `"order-1"`. If the code creates it, pass the function that creates it as a parameter |
| Invented data from a library, such as Faker | The same library with a fixed seed and a fixed date, or better, written values |
| `expect(rows[0].name)` without an order | `ORDER BY` in the query, if the product promises an order. If not, `expect(names).toEqual(expect.arrayContaining([...]))` with its length |
| `await sleep(500)` | `await vi.waitFor(() => expect(status()).toBe("ready"))`, or move the clock: `vi.advanceTimersByTime(500)` |
| `0.1 + 0.2` | Whole numbers, as `money` says, or `toBeCloseTo` |
| A fixed port | Port `0`, so the system chooses a free one |

Check that the date library of the project obeys the fixed clock: some do not, such as `temporal-polyfill` in Node.js 26. Then pass the
current moment to the function, as `dates` says.

Test the limits of time too: the last day of the month, February 29, the change of the clock in the countries that have it, and the
second in which something expires.

## The database
Use the same engine as production, such as PostgreSQL, in a separate database with invented data. Another engine accepts things that
yours rejects.
1. Create the tables once, with the real migrations, before all the tests.
2. Open a transaction before each test, and undo it after. It is much faster than deleting and creating again:

```ts
beforeEach(() => db.query("BEGIN"));
afterEach(() => db.query("ROLLBACK"));
```

- It only works if the code uses **that same connection**. Pass the connection to the code.
- If the code opens its own transactions, or another program uses the database, such as in E2E, undoing does not reach it. There, each
  test creates its own company or person, and works only with it.
- Before you write the first one, check that the address is the one of the tests, and stop if it is not. Never the database with real data.

## What to replace
| What | Replace it? |
|---|---|
| Payment, email, SMS, AI, maps, and other companies | Yes, always. Also their errors: rejected, slow, down |
| The clock and chance | Yes |
| Your own functions, services, and rules | **No.** Use the real ones |
| Your database | No, in integration. In a unit test there should be none: separate the rule from the access to data |

- Replace at the border: one file of the project talks with Stripe, and the test replaces that file or its answer from the network.
- Check the result, such as "the order is paid", not that a function was called. The exception is when the call is the result, such as
  "one email was sent, and not two".
- If a test needs more than three replacements, the code does too many things. Say it.
- `assets/vitest.setup.ts` stops the calls to the internet made with `fetch`. It does not see libraries that use another way, such as
  the one of Stripe. For those, propose MSW with `onUnhandledRequest: "error"`.

## Contract tests
A replacement can lie: the service changes, and your test still passes. A contract test checks that both sides expect the same.

| Between | How |
|---|---|
| Our frontend and our API | One description of the data, such as one Zod schema or the OpenAPI file, used by both. The test calls each endpoint and checks that the answer fits. Include the errors |
| Our code and an external service | Save a real answer of its test mode, without personal data. The test passes it through your code. Each night, another one asks the test mode of the service and checks that the shape is the same |
| Teams that publish at different times | Pact. For one team it is too much |

- The nightly one does not block anything: it fails because of a change of others, so it creates a task.
- For messages that arrive from a service, such as webhooks, test: the correct signature, a wrong one, the same message twice, and
  messages out of order.

## Is the test good?
Read the code and change it in your head: `>` for `>=`, delete a line, return empty. If no test would fail, one is missing. For money and
permissions, propose Stryker once: it does this alone, but it runs the tests many times, so it needs its own yes.

For rules with many combinations, such as dividing an amount without losing a cent, propose `fast-check`: it looks for values that break
the rule. Always with a fixed seed.

Sources:
- https://abseil.io/resources/swe-book/html/ch12.html (behaviors, results instead of calls, no logic inside)
- https://martinfowler.com/bliki/ContractTest.html (once a day is enough, and it does not have to block)
- https://arxiv.org/abs/2602.00409 (36% of the commits of agents that touch tests add replacements, and 26% of the ones of people)
- https://arxiv.org/abs/2103.07189 (mutation tests at Google)
- https://docs.stripe.com/automated-testing
- https://vitest.dev/guide/mocking and https://mswjs.io/docs
