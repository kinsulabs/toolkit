# The logger in Next.js

Tested on 2026-12-28 with Next.js 16.5.3, `@vercel/otel` 2.3.0, and pino 10.4.0, on Linux. Check the official pages if your
versions are different.

## Install
Follow `terminal` before you install. The packages, which need no account:

```
npm install pino @opentelemetry/api @opentelemetry/core@2 @vercel/otel @opentelemetry/sdk-logs @opentelemetry/api-logs @opentelemetry/instrumentation
```

- `pino` writes the logs. The others create the trace ID, and are the ones that Next.js recommends.
- `@opentelemetry/core` stays in version 2 because `@vercel/otel` 2.3 works with that one. Check it with
  `npm ls @opentelemetry/core`: only one version must appear.

## Files
Copy them from `assets/`. With `src/`, put them inside it.

| From | To | For |
|---|---|---|
| `error-reference.ts` | `lib/logging/` | The number that the person sees |
| `safe-error.ts` | `lib/logging/` | Taking private data out of the errors |
| `logger.ts` | `lib/logging/` | The logger |
| `measures.ts` | `lib/logging/` | Adding up the database and the cache |
| `run-query.ts` | `lib/logging/` | Measuring each query, and cleaning its errors |
| `track.ts` | `lib/logging/` | One log for each piece of work |
| `nextjs/request-log.ts` | `lib/logging/` | One log for each request to an endpoint |
| `nextjs/instrumentation.ts` | The root of the application | Starting the trace, and saving the errors of the pages |

If `instrumentation.ts` already exists, join them. They are files of the project now, so the user can change them.

In `.env.example`, as `secrets` says. None is secret, and all have a value by default:

| Variable | Value |
|---|---|
| `SERVICE_NAME` | `web` |
| `APP_ENV` | `development`, `staging`, or `production` |
| `APP_VERSION` | The commit. The hosting usually gives it, such as `VERCEL_GIT_COMMIT_SHA` in Vercel |
| `LOG_LEVEL` | Empty. Only to change the level |
| `API_URL` | The address of the separate API, if there is one. It receives the trace ID |

If the project already has another name for the address of its API, use that one in `instrumentation.ts`.

## Use
```ts
// An endpoint: app/api/orders/[id]/route.ts
export const GET = withRequestLog('/api/orders/[id]', async (request, context) => { ... });

// A server action, the data of a page, a job, or a call to another service
const order = await track('orders.create', () => createOrder(input), { user_id: user.id });

// Every query
const rows = await runQuery(() => db.select().from(orders).limit(20));

// A step, only in development
logger.debug({ event: 'orders.discount', rule: 'first_order' }, 'orders.discount');
```

- **What the person did wrong is an answer, not an error.** Return it with its status, such as 422. Only what nobody expected
  is thrown.
- `redirect()` and `notFound()` work inside `track` and `withRequestLog`, and are not written as failures.
- With "Cache Components", a `GET` that does not use the request can run during the build. Its log appears there, not in each visit.
- `lib/logging/logger.ts` uses Node.js. Do not import it in a client component or in the Edge runtime.

## The error pages
`error.tsx` receives `error.digest`. In what goes through `track`, it is the reference of the trace. In the rest, it is a number of
Next.js, and `onRequestError` saves it in the same field, `error_ref`. Show it as it comes:

```tsx
{error.digest && <p>Reference: {error.digest}</p>}
```

- **Wrap in `track` the data of each page.** This way the number belongs to only one request.
- Create `app/error.tsx`, `app/global-error.tsx`, for a failure of the main layout, and `app/not-found.tsx`, without a number.
- Keeping our own `digest` works in the version we tested, but the documentation does not promise it. If a new version changes
  it, the number is still found, because `onRequestError` saves the one that the page shows. After updating Next.js, repeat "Check".

**Errors that only happen in the browser** have no `digest`. With an error tool such as Sentry, create the number once and send it
with the error. We did not test this part with an account:

```tsx
const [reference] = useState(() => error.digest ?? createErrorReference());
useEffect(() => {
  if (!error.digest) Sentry.captureException(error, { tags: { error_ref: reference } });
}, [error, reference]);
```

Without that tool, show no number in this case.

## The console of the browser, in the terminal
From Next.js 16.2, this option sends what the browser writes to the terminal, only in development. You can read it without asking
the user, and without opening the page:

```ts
// next.config.ts
logging: { browserToTerminal: true },
```

## Limits that you must know
- **Next.js also writes its own copy of each error of a page,** as text, and our files do not clean it. That is why the queries go
  through `runQuery`, and why a message of an error never has private data.
- A page has no log with its total time. The hosting and the traces have it.

## Check
Call the application by hand, as `workflow` says to start it:
1. An endpoint that works: one line, with `trace_id`, `route`, and `duration_ms`.
2. One that fails, with a temporary `throw`: the `reference` of the answer is in the logs. Remove the `throw`.
3. With an invented header, the `trace_id` of the log must be **another one:**
   `curl -H "traceparent: 00-11111111111111111111111111111111-2222222222222222-01" http://localhost:3000/api/...`.
   In PowerShell, write `curl.exe`.
4. With a separate API, the same `trace_id` appears in both applications.

Official pages:
- https://nextjs.org/docs/app/guides/open-telemetry
- https://nextjs.org/docs/app/api-reference/file-conventions/instrumentation
- https://nextjs.org/docs/app/api-reference/config/next-config-js/logging
- https://github.com/pinojs/pino/blob/main/docs/api.md
