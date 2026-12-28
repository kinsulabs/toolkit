# Measuring

## Conditions
The numbers are only useful if both sides are equal:

- **Production build.** In development mode, everything is slower and heavier. Build it, and start it as the project says. The
  server follows `workflow`, and you close it when you finish.
- **The same computer, data, and page,** before and after. Say them in the message.
- **Enough invented data,** such as 10,000 records in the temporary database, when the task has a list or a query on a table that
  grows. Never copy real data to measure.
- **Five runs, and the median.** Say the first one too if it is very different: it is the visit without a cache.
- Never measure in production without a yes, and never send many requests at the same time. That is a load test, and
  belongs to `tests`.
- For the "Before", measure before you change the code. If you forgot, use the starting branch in another folder, or leave it out. Do
  not remember a number.

## What you measure
**Pages and requests that need no session:**

```
node .agents/skills/performance/scripts/measure-page/measure-page.mjs http://localhost:3000/ --runs 5
```

It says the time until the first answer and until the end, the weight, the compression, `Cache-Control`, and the weight of the code
and the styles that the page asks for. It opens no browser, so **it does not know when the person sees the page**.

**Pages with a session:** the script does not sign in, and you never ask for a cookie. Read the durations in the logs of the server,
when the user tries the page or when you call the function with invented data. If there is no log yet, say "Not measured".

**Database:** the number of queries for one request, and the slow ones with `EXPLAIN`. The number of queries cannot grow with the number
of rows: try with 10 and with 100.

## When something is slow
Find where the time goes before you change anything, from outside to inside:

| Where | How to know | Usual cause, and correction |
|---|---|---|
| Network and weight | The script: large size, no compression | Images without reducing, too much code. Send less |
| Browser | Lighthouse: high TBT or LCP | Code that is not needed at the start, or data that is asked for after drawing |
| Server | High first answer, and the database is fast | Calls one after another, or to a slow service. Join them, limit them, or do them after |
| Database | Many queries, or a slow one in the log | A loop, a missing index, or a list without a limit |
| Another service | Its duration in the log | A time limit, the background, or a cache if it can be old |

1. Correct **one** thing, the largest, and measure again. If it did not improve, undo it.
2. Stop when it is in the "Good" column. More speed with more complexity is not an improvement.
3. If the time changes a lot between runs, say it. Do not choose the best one.

`Server-Timing` can show the parts of a request in the tools of the browser. Use it only in development or for administrators,
because it tells others how the system works.

## Lighthouse: the user runs it
Give the steps of section 6 of `SKILL.md`, with the real address, and in their language. Explain only what applies:

- **The page has a session:** they sign in first. If the session disappears during the report, turn off "Clear storage" in the settings of
  the panel.
- **Incognito window,** because extensions change the result.
- **The same production build,** or the published testing environment. Not the development server.
- **A public page that is already published** can also use https://pagespeed.web.dev, which adds real visits if there are enough.
- A report changes from one run to another. For a comparison, ask for three files and use the median.
- The file can have the address, texts, and a picture of the page. Use invented data, keep it out of Git, and delete it when you
  finish, if the user agrees.

If they send a picture in place of the file, read it, and ask for the file only if you need the details.

### Reading a report
Do not open the complete JSON: it is very long. Use the script, with one file or with several of the same page:

```
node .agents/skills/performance/scripts/read-lighthouse/read-lighthouse.mjs <file.json> [<file.json>...]
```

Then:
1. Check that it is the correct page, a production build, and a report without errors.
2. Explain the result in two or three lines without initials: "People see the main content in 3.4 seconds. The goal is 2.5."
3. Propose at most three corrections, ordered by what they gain, and say in which file each one is. The gain of the report is an estimate:
   say so.
4. Do not follow every advice. Some come from the environment, such as the local server without HTTP/2.
5. When the user accepts, do it as a task of `tracking`. At the end, ask for a new report to compare. Only then you can say how much
   it improved.

**Lighthouse is a laboratory.** It uses one simulated phone, and nobody presses anything, so it cannot know the INP. A good report
does not promise that everyone sees it fast. After publishing, the real visits decide.

## Sources
- web.dev, Core Web Vitals and their limits: https://web.dev/articles/defining-core-web-vitals-thresholds
- web.dev, time to first byte: https://web.dev/articles/optimize-ttfb
- web.dev, laboratory and real visits: https://web.dev/articles/lab-and-field-data-differences
- Chrome, Lighthouse: https://developer.chrome.com/docs/devtools/lighthouse
- Chrome, Total Blocking Time: https://developer.chrome.com/docs/lighthouse/performance/lighthouse-total-blocking-time
- Lighthouse, why the result changes: https://github.com/GoogleChrome/lighthouse/blob/main/docs/variability.md
- Lighthouse, pages with a session: https://github.com/GoogleChrome/lighthouse/blob/main/docs/authenticated-pages.md
- MDN, Server-Timing: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Server-Timing
