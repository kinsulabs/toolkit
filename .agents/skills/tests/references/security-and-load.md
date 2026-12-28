# Security and load tests

## Security
`security` and `database` say what to protect, and each of their references has a list called "Tests". This file says which ones cannot be
missing and how they become automatic. They are integration tests almost always: they are faster, and call the server without the page, as an attacker does.

**For each entrance of the server that reads or changes private data:**

| Who calls | Expected |
|---|---|
| Nobody signed in | Rejected |
| Another person of the same company, without permission | Rejected, or "not found" |
| A person of **another company**, with the correct ID of the record | "Not found", and nothing changes |
| A person with a lower role | Rejected |
| The correct person | Works. Without this row, a server that rejects everyone would pass |

After each rejection, check in the database that nothing changed. The answer alone is not enough.

**Depending on what the feature touches:**

| It touches | Test |
|---|---|
| Text that others see | The values of `references/xss.md` appear as text, and nothing runs. It needs a browser |
| Search, filters, order | `' OR 1=1 --` finds nothing more, and a field that is not in the list is rejected |
| Fields that the person sends | Adding `role: "admin"` or the ID of another company does not change anything |
| Sign in, codes, messages | The attempt after the limit receives `429`. An account that exists and one that does not answer the same |
| Files | Too big, another type with a changed extension, and a name such as `../../x` |
| Payments | A changed price or plan in the browser is ignored. A webhook without its signature is rejected |
| Errors | The answer has no query, path, or stack trace |

- Name them `*.security.test.ts`, so `npx vitest run security` finds them. They run in every pull request, because they block.
- To check them all without forgetting one, keep a list of the entrances in one test, and make it fail when a new one is not in the list.
- **Each night:** the check of dependencies. Also propose ZAP once, in its passive mode (baseline): it visits the pages and looks at the
  headers and cookies, without attacking.
- **An active scan** sends real attacks. Only against this project running on this computer, as `security` says, and with a yes. Never
  against a published address, also a temporary one: the hosting can forbid it, and Supabase and Vercel have rules about it.
- They do not replace the review of `security` or a professional test.

## Load
It answers how many people the product holds. It is not part of a normal task: propose it before a launch, a campaign, or a big change of
the database.

1. **Ask:** how many people at the same time on a normal day and on the best day, and which two or three actions they do the most. The maximum
   time comes from `performance`.
2. **Where:** `staging` or a temporary copy, with a similar size and invented data. **Never production.** Replace payments, emails, SMS, and
   AI, because each call costs money.
3. **Check the rules of the hosting first.** Vercel allows load tests only in the Enterprise plan, with a previous yes from them. Without it, test
   the server on another machine.
4. **Show the cost and ask for a yes.** It can use the monthly amount of the database or the hosting.
5. **Go up slowly,** and stop when it starts to fail:

| Step | People | Time | It answers |
|---|---|---|---|
| Smoke | 1 to 5 | 1 minute | Is the script correct? |
| Average | A normal day | 5 to 60 minutes | Does it hold its speed? |
| Stress | The best day, and a bit more | 5 to 60 minutes | Where does it get slow? |
| Spike | From few to many at once | A few minutes | Does it come back alone? |
| Soak | A normal day | Hours | Does it get worse with time? Only if the user needs it |

- Recommended tool: k6. Write limits that pass or fail, such as `p(95)<500` and less than 1% of errors, not only numbers.
- Report: how many people it held, what failed first, the 95% slowest times (p95), and one recommendation. Save it in the plan.

Sources:
- https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/05-Authorization_Testing/
- https://www.zaproxy.org/blog/2020-04-09-automate-security-testing-with-zap-and-github-actions/
- https://grafana.com/docs/k6/latest/testing-guides/test-types/
- https://vercel.com/kb/guide/what-s-vercel-s-policy-regarding-load-testing-deployments
- https://supabase.com/aup
