# The logger in NestJS

Tested on 2026-12-28 with NestJS 12 and Express, `@opentelemetry/sdk-trace-node` 2.12 and pino 10.4.0, on Linux, receiving requests
from Next.js. Not tested with Fastify.

## Install
Follow `terminal` before you install. No account is needed:

```
npm install pino @opentelemetry/api @opentelemetry/sdk-trace-node
```

## Files
Copy to `src/logging/` the files `error-reference.ts`, `safe-error.ts`, `logger.ts`, `measures.ts`, `run-query.ts`, `track.ts`, and
`nestjs/request-log.ts` from `assets/`. New projects of NestJS 12 use modules of JavaScript (`"type": "module"`): there, add `.js` to the imports between
them, such as `'./logger.js'`.

The variables are the ones of `nextjs.md`, with `SERVICE_NAME=api`.

```ts
// main.ts
const app = await NestFactory.create(AppModule, {
  logger: new ConsoleLogger({ json: process.env.NODE_ENV === 'production' }),
});
app.use(requestLog({ acceptTrace: true }));
app.useGlobalFilters(new FailureFilter(app.get(HttpAdapterHost).httpAdapter));
```

- `requestLog` goes before any other `app.use`, so nothing stays out.
- **`acceptTrace`:** `true` only if the API is reached just by the servers of the project. If browsers or other companies call it,
  write `false`, and the API creates its own trace.
- `FailureFilter` answers the unexpected failures with the reference. The errors that the code chose, such as
  `NotFoundException`, do not change. If the project already has a filter for everything, join them: only one can answer.
- For jobs, calls to other services, and queries, use `track` and `runQuery`, as in `nextjs.md`.
- The logger of NestJS writes only its own messages, such as the ones of the start. The code of the project uses `logger`.

## If the project has `@nestjs/observe`
New projects of NestJS 12 include it. It is a service with an account that also creates traces, with another ID. **Do not use both:**
ask the user once. If they do not have an account there, recommend removing it. If they use it, keep it, and add only what is missing.

## Check
1. `GET` of a route that works: one line, with `route` as the pattern.
2. One that fails, with a temporary `throw new Error('test')`: the `reference` of the answer is in the logs. Remove it.
3. One that does not exist: `"route": "unmatched"`, without the address.
4. From the web application: the same `trace_id` in both.

Official pages:
- https://docs.nestjs.com/techniques/logger
- https://docs.nestjs.com/exception-filters
- https://opentelemetry.io/docs/languages/js/propagation/
