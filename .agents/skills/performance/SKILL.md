---
name: performance
description: Rules for a product that loads fast and keeps working when it grows, including measuring, the cache of the frontend and the backend, images and uploaded files with their maximum size and allowed types, lists that are always paginated, and Lighthouse reports. Use before building or changing a screen, a list, an endpoint, a query, an upload, or a cache, when something is slow, when the user shares a Lighthouse report, and before the final message of a task that changed any of them.
license: MIT
compatibility: The rules work with any language and any AI agent. The scripts need Node.js 22.12 or later. The included files are for TypeScript, and images.ts needs sharp.
metadata:
  author: KinsuLabs
  version: "1.0"
---

# Performance rules

Goal: the user sees the page soon, the product stays fast with a thousand times more data, and every number that you
show was measured.

```
plan: limits of files, pages of lists, cache -> build -> measure -> correct the cause -> measure again
      -> final message with the numbers -> the user runs Lighthouse, if they want -> improve with the report
```

## Related skills
| Topic | Skill | If you cannot find it |
|---|---|---|
| What each log says, and its format | `logging` | Write the duration of each request on the server, without private data |
| Load tests, and when the tests run | `tests` | Ask before you run one, and never against production |
| Indexes and `EXPLAIN` | `database` | Look at the plan of a slow query before you change it |
| Who can upload, real content of a file, storage | `security` | Check everything again on the server |
| Which technology keeps the cache or the files | `stack` | Use what the project already has |
| Simple code | `code-quality` | Do not add a layer that no number asks for |

## 1. Rules that always apply
1. **Measure before you optimize.** Do not guess what is slow. Without a number from before, you cannot say that it improved.
2. **Correct the cause before you add a cache.** A cache hides a slow query, and adds the problem of old data. The order is:
   ask for less, ask once, improve the query, and only then keep the answer.
3. **Every list is paginated,** in the database, the API, and the screen. Section 3.
4. **Every upload has a maximum size and a short list of types,** and the person sees both before choosing. Section 4.
5. **Do not ask one by one.** A query or a call inside a loop becomes one query for the group. If two things do not depend on
   each other, ask for them at the same time.
6. **Send only what the screen shows.** Name the fields instead of sending the complete record, and calculate totals in the
   database.
7. **What takes longer than a few seconds runs in the background:** reports, imports, sending many emails. The person
   sees that it started and how it ends.
8. **Every call to another service has a time limit,** and the screen works or explains itself if it does not answer.
9. **Send less code to the browser.** Before adding a library to a screen, check what the project already has. Load heavy parts,
   such as an editor, a map, or a chart, only when they are seen.
10. **Fast is not less safe.** Never remove a validation, a permission, or a log to gain time.

## 2. Cache
Use one only when all are true: the same answer is asked for many times, it is slow or expensive to get, and it can be a
little old. If not, do not add it, and say why in one line of the plan.

| Where | Good for | Default |
|---|---|---|
| Browser | Styles, code, fonts, images | Files with a hash in the name: one year. The framework already does it |
| Memory of the frontend, such as TanStack Query | Data that several screens ask for | Seconds or a few minutes, and refreshed after a change |
| Framework, on the server | Pages and data that are the same for many people | The time that the data can be old |
| Backend, such as Valkey | Results shared by several servers | Only if it is in `PROJECT.md`, or a measurement shows the need. Then ask with `stack` |

1. **In the plan, show the user one table:** what is kept, where, for how long, what clears it, and how old it can look to a
   person.
2. **Every entry expires,** also when a change clears it. A cache without an end is a hidden second database.
3. **Clear it in the same function that saves the change.** The person who made the change sees it immediately.
4. **Private data never goes in a shared cache.** The key has the company and the user, and the permission is checked before
   reading the cache, not only the first time.
5. **Never decide with an old value** if it moves money, stock, access, or a plan limit. Show it from the cache if you
   want, but read the real one before you charge, sell, or let someone in.
6. **The product works without the cache,** only slower. If it fails, record it and go to the source, with a limit.

Before you write one, read `references/cache.md`.

## 3. Lists: always paginated
1. **No answer returns everything.** The backend puts the maximum, also if the request does not ask for it or asks for more.
   Starting values: 25 for each page, and never more than 100.
2. **How it looks is free:** numbered pages, a "Load more" button, or infinite scroll. The server is paginated in all of them.
3. **Paginate from the first version.** Adding it later breaks whoever already uses the API.
4. **The order is fixed and has no ties:** add the `id` at the end. Without it, records repeat or disappear between pages.
5. It also applies to what is easy to forget: the options of a search field, the comments inside a post, the admin
   panel, an export, and the pages of another service.

The only exception is a short list that lives in the code and does not grow with use, such as the countries. If people or
the product add elements, it is paginated.

Before you write one, read `references/lists.md`.

## 4. Images and files
Starting values. Change them with the product, in the plan, and never leave one without a limit:

| Kind | Types | Maximum of each one | Files | What is saved |
|---|---|---|---|---|
| Profile photo | JPG, PNG, WebP | 10 MB | 1 | WebP, up to 512 x 512 |
| Image: product, post, evidence | JPG, PNG, WebP | 10 MB | 10 | WebP, longest side up to 2048 |
| Document | PDF | 10 MB | 5 | The same file |
| Spreadsheet to import | CSV, XLSX | 5 MB | 1 | The same file, read in the background |
| Video, only if the product needs it | MP4 | 50 MB | 1 | The same file |

1. **Write them once.** Copy `assets/file-limits.ts` to `lib/`. The form, the server, and the text on the screen
   read it from there.
2. **The person sees the limit before choosing:** "JPG, PNG or WebP. Up to 10 MB each, 10 files." If one is rejected, say
   which one and why.
3. **Convert every image on the server** with `assets/images.ts`: it turns it the right way, reduces it, saves it as WebP, and
   removes the location and other hidden data. Keep the original only if the product needs it.
4. **A file goes directly from the browser to the storage,** with a signed permission. Large files through your server use its
   memory, and many hostings reject them.
5. **On the screen,** send the size that is seen, reserve its space, and load late what is below.

Before you build an upload or show images from people, read `references/files.md`.

## 5. Measure
| The task | Measure |
|---|---|
| New or changed screen, list, endpoint, query, upload, or cache | Yes, always |
| "It is slow" | Yes, before you touch anything, and after |
| Minimal change, texts, or only documents | No |

1. **You measure without opening a browser:** the answer of the server, the weight of the page, and the database, with
   `references/measuring.md`. Calling a page a few times is not a load test, and it does not need to wait for the tests.
2. **Only the user can see the page load,** with Lighthouse. Never open a browser or run Lighthouse for them, as section 7 of
   `tracking` says.
3. **Leave the measurement in the logs,** so the next person sees it without you. For each request: total duration,
   route pattern, status, time and number of queries of the database, and if the cache was used. For each call to
   another service and each background job: its duration and result. `logging` has the names of the fields.
4. **Never invent, round in your favor, or estimate.** What you did not measure says "Not measured" and why.

| What | Good | Who measures it |
|---|---|---|
| First answer of a page | 0.8 seconds or less | You |
| Request of the API | 0.3 seconds or less, our starting value | You |
| The main content is seen (LCP) | 2.5 seconds or less | The user, with Lighthouse |
| The page does not jump (CLS) | 0.1 or less | The user, with Lighthouse |
| The page is blocked while loading (TBT) | 0.2 seconds or less | The user, with Lighthouse |
| It answers when someone presses (INP) | 0.2 seconds or less | Only real visits, after publishing |

## 6. In the final message
Put this part after "Final audit", in the language of the user, and save it in the plan too:

<example>
**Performance.** Production build on this computer, 5 runs, 10,000 invented orders.

| What | Before | Now | Good |
|---|---|---|---|
| `/orders`, first answer | 1.9 s | 0.21 s | 0.8 s |
| `/orders`, code and styles | 410 KB | 236 KB | - |
| `GET /api/orders` | 1.7 s, 101 queries | 0.06 s, 2 queries | 0.3 s |
| When the user sees it | - | Not measured: it needs Lighthouse | 2.5 s |

**It can be faster:**
1. Load the chart only when it is seen. It is 120 KB of the 236 KB. I recommend it.
2. Keep the totals for one minute. It is not needed yet: they take 0.02 s.

**If you want to know how fast people see it,** run Lighthouse and give me the file:
1. In Chrome, open http://localhost:3000/orders in an incognito window, and sign in if it asks.
2. Press F12, open the "Lighthouse" tab, and choose "Navigation", "Mobile", and only "Performance".
3. Press "Analyze page load". Then open the menu of the report and choose "Save as JSON".
4. Tell me where you saved it.
</example>

- A new screen has no "Before". Leave out the column.
- Give at most three suggestions, the one that gains most first, each with its number. If nothing is worth it, say so. Do not
  invent work.
- A suggestion is a proposal: do it only if the user accepts, as a new task. What does not meet section 3 or 4 is not a
  suggestion: correct it now.
- The Lighthouse steps go only when the task changed a screen, and they never block the task. If the user does not want to do it, do
  not insist.
- When they share the report, follow "Reading a report" in `references/measuring.md`.

## References
| File | When |
|---|---|
| `references/cache.md` | You add, change, or remove a cache, or someone sees old data |
| `references/lists.md` | You create or change a list, a search, an export, or an endpoint that returns several records |
| `references/files.md` | People upload something, or the product shows images |
| `references/measuring.md` | You measure, something is slow, or the user shares a Lighthouse report |
