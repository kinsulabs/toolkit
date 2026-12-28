# Data that comes from outside

## Validate at every level
| Level | What it does | Protects |
|---|---|---|
| Frontend | Tells the person what to correct, before sending | No. It only helps |
| API, or the entrance of the server | Checks the type, the format, the length, and the allowed values. Rejects the fields it does not know | Yes |
| Business logic | Checks what depends on other data, such as the stock or the state of an order | Yes |
| Database | Required, unique, ranges, and relations. The last barrier | Yes |

- **Write the rules once.** Use one shared schema for the frontend and the entrance of the server, such
  as one of Zod, if the stack allows it. The database repeats only the ones that must never break.
- Say what is accepted, instead of listing what is forbidden.
- Put a maximum on everything: length of a text, number of elements, size of a file, and size of a page of
  results. The last two are in `performance`.
- The price, the role, the owner, and the company never come from the browser. The server looks for them.
- Validating does not replace showing the text safely. See `xss.md`.

## SQL injection
1. Send the values apart from the query, with the ORM or with parameters. Never join texts.
2. **An ORM is not enough.** Search these words, which go around it: `sql.raw`, `sql.identifier`,
   `$queryRawUnsafe`, `$executeRawUnsafe`, `.unsafe(`, and any query with `+` or `${` outside the
   safe template of the tool.
3. **Names of tables and columns, and the order** cannot be parameters. Choose them from a fixed list in
   the code: `{ date: orders.createdAt, total: orders.total }[value]`, and reject the rest.
4. The user of the database that the application uses cannot create or delete tables. See `database`.
5. The same idea applies to other languages: NoSQL filters, LDAP, templates, and search engines. Never accept
   an object from outside as a filter.

## Commands of the system
Do not run a command with data from outside. If there is no other way, use a function that receives the
arguments in a list, without a shell, such as `execFile`, and accept only values from a fixed list.

## Files that people upload
- Check who can upload, and put a limit of size and quantity. For a compressed file, also after opening it.
- Accept a short list of types. Check the real content, because the name and the type can lie.
- `performance` has the maximum size, the types, and the quantity of each kind of file, and how to convert the images.
- Save it with a random name that you create, outside the folder of the code, in the storage of the stack.
- Private files are delivered with a link that expires, after checking the permission.
- Do not show SVG or HTML from your own domain. Convert the images again if the tool allows it, which also
  removes the location from the photos.

## Addresses that the server opens (SSRF)
If a person gives an address and your server visits it, such as a preview, an image, or a webhook, they
can make it enter your private network.
1. Prefer a fixed list of allowed domains.
2. If any address must be accepted: only `https`, do not follow redirects, put a limit of time and size, and
   reject private, local, and cloud metadata addresses, such as `169.254.169.254`. Check the IP address
   that is really used in the connection, because the name can change after the check.
3. In Next.js, write exact domains in `images.remotePatterns`, and leave `dangerouslyAllowLocalIP` off.

## Webhooks
- Check the signature with the library of the service, over the original body, before reading it.
- Save the ID of each message, so the same event does not count twice.
- Reject old messages with the margin of the library of the service. If the service repeats a message with its first date, do
  not reject it for that: the ID and asking the service for the current state protect you.
- For a payment provider, follow `references/provider-messages.md` of the `payments` skill.
- Its secret follows the `secrets` skill.

## Redirects
Accept only internal paths, or a fixed list. `?next=https://other-site.example` takes the person to a
false page. Check it with `new URL(value, origin)` and compare the origin: `//site` and `/\site` also go out.

## Criteria for the plan
- [ ] The server rejects missing, wrong, very long, and unknown values
- [ ] No query, command, or address is built by joining text from outside
- [ ] [Files, webhooks, or redirects, if the task has them] follow this page

Official pages:
- https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Input_validation
- https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html
- https://advisories.gitlab.com/pkg/npm/drizzle-orm/ (a real case in an ORM)
- https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
- https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html
- https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html
