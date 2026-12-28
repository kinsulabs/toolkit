# E2E tests

A person uses the real application in a hidden browser. They are the ones that prove the most, and the ones that fail the most without
a reason, so each one must deserve its place. The examples use Playwright.

## What goes here
- The main path of each feature, from beginning to end, as a person does it.
- What only a browser shows: moving between pages, the session, a file, a payment window.
- Next.js: the components that are `async` on the server. Vitest does not support them.

A message below a field, a calculation, or twenty wrong values of a form go in a lower level.

## Example
```ts
import { expect, test } from "@playwright/test";

test("a customer pays an order and sees its receipt", { tag: "@critical" }, async ({ page }) => {
  await page.goto("/orders/new");
  await page.getByLabel("Product").fill("Coffee");
  await page.getByRole("button", { name: "Pay" }).click();

  await expect(page.getByRole("heading", { name: "Order paid" })).toBeVisible();
});
```

## Rules
1. **Find things as a person does:** `getByRole`, `getByLabel`, `getByText`. If it is impossible, `getByTestId`. Never CSS classes or
   the position in the page. If a button cannot be found by its name, a blind person cannot find it either: correct the page.
2. **Wait for a result:** `await expect(...).toBeVisible()` waits by itself. `expect(await x.isVisible()).toBe(true)` looks only once,
   and fails sometimes. Never `waitForTimeout` or `networkidle`.
3. **Its own data.** Each test creates its company or person. For a unique value that is always the same, use the ID of the test:
   ```ts
   const email = `buyer-${testInfo.testId}@example.com`;
   ```
   Delete what an earlier run left **before** creating it, because a run that stopped in the middle does not clean.
4. **Prepare by the server, not by the screen.** Create the order with a call, and use the screen only for what you test.
5. **Sign in once.** Save the session in a setup project and reuse it. If the tests change data of the account, use one account for each
   worker. The file has a real session: `playwright/.auth/` goes in `.gitignore`.
6. **External services** are replaced. For a payment, the test mode of the provider only in one or two tests, and never through its own
   window: Stripe stops the robots there on purpose.
7. **The clock:** `await page.clock.setFixedTime(...)` before opening the page. It changes the browser, not the server.
8. **Errors too:** for the critical paths, `page.route()` can answer with an error, to see that the person can continue.
9. **Accessibility:** on the main pages, propose `@axe-core/playwright` once. It finds part of the problems, not all.

## Tags
| Tag | Rule |
|---|---|
| `@critical` | If it fails, the product loses money or people cannot work. Around ten in the complete product |
| `@smoke` | Five or fewer. They run in production, so they **only read:** they do not create, pay, send, or delete. If they need a session, it is an account only for this, without data of people |
| `@security` | Attacks that need a browser |

## When one fails
Read the error and the text of the page that Playwright saves in `test-results/` before you change anything. It is enough in most cases,
and you do not need to open the browser. If you need to see it, show the user the path of the screenshot and ask.

Sources:
- https://playwright.dev/docs/best-practices
- https://playwright.dev/docs/clock
- https://playwright.dev/docs/auth
- https://nextjs.org/docs/app/guides/testing/vitest
- https://docs.stripe.com/automated-testing
