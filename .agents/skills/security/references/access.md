# Access to data and actions (IDOR and CSRF)

Broken access is number 1 in the OWASP Top 10 of 2025. IDOR is the most common way: a person changes the ID
of an address and sees the invoice of someone else.

`authentication` answers who the person is. `database` defines the roles, the permissions, and the row
security. This page checks that **every entrance** uses them.

## The rule
Each request passes through the same steps, on the server:
1. Take the person from the session. Never from the address, the body, or a header they can write.
2. Check that they can do that action.
3. Look for the record **together with its owner or company**, in the same query. If it does not
   appear, answer 404.
4. Return only the fields that this person can see.

```ts
// Wrong: looks for any invoice
const invoice = await getInvoice(id)

// Right: looks for an invoice that this person can see
const invoice = await getInvoiceFor(session.user, id)
```

- A UUID makes an ID hard to guess, but it does not give permission. IDs travel in links, emails, and logs.
- The row security of the database is the second barrier. It does not replace this check.
- Changes of many records, exports, files, searches, and counters need the same check.
- A cache cannot give one person the data of another: the key includes the person or the company.

## Where it is usually forgotten
| Entrance | What to check |
|---|---|
| Server Actions of Next.js | Each one is a public address. The check of the page does not cover it, so repeat it inside |
| `proxy.ts` or a middleware | It helps to redirect. It is never the only check |
| Internal or "admin" endpoints | They also check the role. That nobody knows the address does not protect |
| Real time channels | The permission is checked when the person joins each channel, and again when it changes |
| Background jobs | They receive the ID of the person and the company, and check again |
| Direct access from the browser to Supabase or similar | The row security is the only barrier. Every table needs it |
| Data that a page sends to the browser | Everything in the properties of a client component can be read, even if it is not shown |

**One place for the data.** Put the queries and their permission checks in one layer of the server, and let the
pages, the actions, and the API use it. In Next.js, mark it with `import 'server-only'`.

## CSRF: another page acting for the person
- Never change data with `GET`.
- Use the protection of the framework. Next.js compares the origin in Server Actions. In your own endpoints
  with cookies, reject the changes that come from another site, with `Sec-Fetch-Site`, and with
  `Origin` if that header is missing.
- `SameSite` in the cookie helps, but it is not enough alone.
- CORS: write the exact origins. Never answer with the origin you received together with credentials.

## The test of the two people
It is mandatory for every private record. Create person A and person B, and if there are companies, in
different ones:

| B tries, with the ID of A | Must happen |
|---|---|
| Open it | 404 |
| Change it, and delete it | 404, and the record is the same |
| List, search, or export | It does not appear |
| Do it without a session | 401, or the sign in page |
| Do an action of another role | 403 |

Call the server directly, not only the page. Do it by hand before the final message, because the user cannot see
this problem in the screen. If "Tests" in `PROJECT.md` names a tool, write them also as automatic tests, which run
when `tracking` says.

## Criteria for the plan
- [ ] Each new entrance checks the session and the permission on the server
- [ ] Person B cannot see, change, or delete what belongs to person A

Official pages:
- https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html
- https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html
- https://cheatsheetseries.owasp.org/cheatsheets/Nextjs_Security_Cheat_Sheet.html
- https://nextjs.org/docs/app/guides/data-security
