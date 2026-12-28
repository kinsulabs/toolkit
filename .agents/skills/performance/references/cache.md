# Cache

## Before you add one
Answer the four questions in the plan. If one has no answer, there is no cache yet:

1. What number shows that it is slow or expensive, after correcting the query?
2. How old can the data look, in the words of the user? "A new product can take five minutes to appear."
3. What change makes it false, and where in the code does that change happen?
4. Who can see it: everyone, one company, or one person?

<example>
| What | Where | How long | What clears it | How old it can look |
|---|---|---|---|---|
| List of public products | Server, Next.js | 1 hour | Saving a product | Nothing for the editor, a moment for the rest |
| Orders of the user | Frontend, TanStack Query | 30 seconds | Creating or cancelling an order | 30 seconds |
| Balance of the account | Not kept | - | - | Never old |
</example>

## Browser: the `Cache-Control` header
| Answer | Header |
|---|---|
| File with a hash in its name | `public, max-age=31536000, immutable` |
| Page or data that is the same for everyone | `no-cache`, which keeps it but asks if it changed, or a short `max-age` |
| Page or data of one person | `private, no-cache` |
| Very sensitive: documents, health, keys shown once | `no-store` |

- Without `private`, a cache in the middle can give the page of one person to another one. A cookie does not make it
  private by itself.
- Do not write by hand the headers that the framework already sends for its files.
- To change a file that is kept for a year, change its name. Nobody can clear the browser of other people.

## Memory of the frontend
With TanStack Query, its defaults are safe but ask often: the data is old immediately, and it is asked for again when the
window gets the focus.

- Give `staleTime` to each kind of data, with the table of the plan. Do not put one large value for everything.
- **The key has everything that changes the answer:** `["orders", companyId, { status, cursor }]`. If a filter is missing, a screen
  shows the results of another one.
- After saving, call `invalidateQueries` with the start of the key: `["orders", companyId]`.
- **When someone signs out or changes company or account, clear it** with `queryClient.clear()`. On a shared computer, the next
  person would see it.
- Do not save private answers in `localStorage`.

## Next.js on the server
Look at the version of the project and `cacheComponents` in its configuration first, because the rules are different. This is
for version 16 with Cache Components on:

```ts
import { cacheLife, cacheTag } from "next/cache";

export async function getPublicProducts(companyId: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(`products:${companyId}`);
  return listPublicProducts(companyId);
}
```

- **Always write `cacheLife`.** Without it, the time is not visible to who reads the code.
- The arguments are part of the key. So the company and the user go as arguments, after checking the session outside.
  `cookies()` and `headers()` do not work inside.
- After a change in a Server Action, use `updateTag`: who made it sees it immediately. In a webhook or a Route Handler, use
  `revalidateTag(tag, "max")`, which can still show the old one once while it is renewed. The form with only the tag is deprecated.
- What is different for each person and must be new has no `"use cache"`: it goes inside `<Suspense>`, so the rest of the page
  appears before.
- **In serverless hosting, the memory is lost between requests.** What is calculated when someone visits is almost never
  reused. Do not count on it to protect the database: measure it, and consider `"use cache: remote"` only with a real need, because
  it can cost money.

## Backend: Valkey or a compatible one
1. **Read, and if it is not there, ask the source and save.** One module does it. No other file touches the cache.
2. **Key:** `<application>:<version>:<company>:<what>:<id>`, such as `shop:v1:c_82:product:917`. Increase the version when
   the shape of the data changes. An old entry would break the new code.
3. **Add a little randomness to the time,** such as 10%. If a thousand entries expire in the same second, all of them go to the
   database together.
4. **If many people ask for the same missing entry,** only one goes to the source and the others wait for it. It matters only
   for popular and slow entries.
5. **Keep "it does not exist" for a few seconds** if it is asked for often. Never keep an error as if it were a result.
6. **Put a maximum of memory and let it delete the least used,** such as `allkeys-lru`. For this reason, the cache and the
   queue never share an instance.
7. **Short time limit.** If the cache does not answer in some milliseconds, go to the source.
8. Clear by exact key or by version. Never search all the keys in production: it blocks the others.
9. Personal data in the cache is also personal data: it expires, and it is deleted with the account, as `compliance` says.

## What is never decided with a cached value
- Permissions, roles, and sessions. `authentication` leaves the cache of the session off for this reason.
- Balance, stock, and price at the moment of charging, and the uses that a plan has left.
- Codes, links that work once, and the state of a payment.

## If someone sees old data
1. Find which cache answered: browser, frontend, framework, or backend. Look at the header, the log, and the key.
2. Look for the change that did not clear it. That is the cause. Lowering the time only hides it.
3. If someone saw the data of another person, stop. It is a vulnerability: turn off that cache first, and follow
   `security`.

## Sources
- AWS, caching challenges and strategies: https://builder.aws.com/content/3K9TeXp6strMiJ4vhakpRD7BQWO/caching-challenges-and-strategies
- MDN, HTTP caching: https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching
- Next.js, caching: https://nextjs.org/docs/app/getting-started/caching
- Next.js, revalidating: https://nextjs.org/docs/app/getting-started/revalidating
- TanStack Query, defaults: https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults
- Valkey, eviction: https://valkey.io/topics/lru-cache/
