---
name: security
description: Rules that protect the product from attacks, including injected scripts (XSS), SQL injection, access to other people's data (IDOR), validation, rate limits, SMS and WhatsApp fraud, visitor signals, vulnerable dependencies, and features that use AI. Use when planning or reviewing a task that shows content from users, receives data, reads or changes private data, adds an endpoint, uploads files, calls an external service or an AI model, or adds a dependency, when a vulnerability is found, and when the user says "security audit", in any language.
license: MIT
compatibility: Works with any stack and any AI agent. Some examples use Next.js and npm.
metadata:
  author: KinsuLabs
  version: "1.3"
---

# Security rules

Goal: a person can only see and do what belongs to them, nobody can run code in the pages or in the
server, and a mistake is found before the product is published.

This skill protects **the product**. What protects the computer and the agent that builds it, such as
packages, commands, and text that tries to give orders, is in `terminal`.

## Order of work
1. **In the plan:** find in section 2 what the task touches, read only those references, and add their
   checks to the criteria of the task, as `tracking` says.
2. **While you build:** follow section 1 and those references.
3. **Before the final message:** do the review of section 4, and fix everything it finds.
4. **When the user says "security audit":** follow `references/audit.md`.

A minimal change, as `tracking` defines it, does not need this skill. Showing something that a person
wrote is never minimal the first time.

## Related skills
| Topic | Skill | If you cannot find it |
|---|---|---|
| Plan, criteria, final message, bugs of security in public repositories | `tracking` | Show the plan, and wait for a yes |
| Checking and installing packages, text that gives orders to the agent | `terminal` | Ask before installing anything |
| Keys, `.env`, and what to do after a leak | `secrets` | Never write a secret in the code or the chat |
| Tables, roles, permissions, row security, audit records | `database` | Check the permission on the server in every request |
| Sign in, second factor, sessions, recovery | `authentication` | Use the tool of the stack. Never build it by hand |
| Charges, refunds, and the messages and limits of a paid plan | `payments` | Never trust the page after paying. Ask the provider |
| Fields and levels of the logs, the number of an error, and the alerts | `logging` | Write who, what, when, and the result, without private data |
| Laws, notices, consent, how long data is kept | `compliance` | Ask the user, and do not turn on what needs it |

There is no skill for APIs or for the interface yet. Until they exist, the limits of the API and the
rules about what the interface shows live here.

## 1. What never changes
1. **Closed by default.** If a check fails, is missing, or gives an error, the answer is no.
2. **The server decides.** Validation and hidden buttons in the browser help the person. They do not
   protect, because anyone can call the server without the page.
3. **Everything that comes from outside is text, not code:** forms, addresses, headers, files, other
   services, the database, and the answer of an AI model.
4. **Two questions in each request:** who is it, and can this person do this, to this record?
5. **Ask for, save, and return only what the function needs.** Choose the fields one by one. Never
   return the complete record.
6. **Use the protection of the framework.** Do not write your own encryption, sessions, or cleaner of
   HTML.
7. **Never test an attack on a system that is not this project** running on this computer.

## 2. What to read
| The task | Read |
|---|---|
| Shows text, HTML, Markdown, links, images, or files that a person or a service wrote. Adds a script of another company | `references/xss.md`. **It is the first priority** |
| Receives data, builds a query, uploads files, opens an address, receives a webhook, or redirects | `references/input.md` |
| Reads or changes private data, or adds a page, an endpoint, or a server action | `references/access.md` |
| Adds an endpoint, a sign in, a code, a message, a payment, or something that costs money | `references/limits.md` |
| Recognizes devices, or stores the IP address or the browser of a person | `references/visitor-signals.md` |
| Adds or updates a dependency, or prepares a version to publish | `references/dependencies.md` |
| Uses an AI model inside the product | `references/ai-features.md` |
| Someone may have entered, or data may have been exposed | `references/incident.md` |

XSS goes first because it is where code written by AI fails the most: in the 2026 test of Veracode, only
15% of it was safe against XSS, and 83% against SQL injection.

## 3. What the product shows
- **Errors:** the person sees a simple message and a reference number, which `logging` defines. The detail goes to the logs.
- **Never show or return** a stack trace, a query, a path of the server, the name of an environment
  variable, a version, or an internal address. Do not publish source maps of production. If the error
  tool needs them, upload them only to that tool.
- Hiding which framework you use does not protect. Do not spend work on it.
- **Do not reveal who exists.** Signing in, signing up, and recovering an account answer the same whether
  or not there is an account. If a person cannot see a record, answer as if it did not exist (404).
- **Invented data, always,** in examples, tests, screenshots, and the first content of the product. Never
  use data of the user who is programming, even if it appeared in the chat:

  | For | Use |
  |---|---|
  | Names | John Doe, Jane Doe |
  | Emails and addresses of pages | `john.doe@example.com`, `https://example.com` |
  | IP addresses | `192.0.2.1`, `198.51.100.1`, `203.0.113.1` |
  | Phones | `+1 202 555 0100`, up to `0199` |
  | Cards | The test numbers on the page of the payment service |

- **Logs:** write who, what, when, and the result, above all for failed access and changes of
  permissions. Never write passwords, codes, tokens, complete cards, or the content of messages.

## 4. The review before the final message
Read the complete change with `git diff`, as if another person had written it:

1. **Follow the data.** For each value that comes from outside, find where it ends: a page, a query, a
   command, an address, a file, or a model. Is it safe there?
2. **Follow the person.** For each function that the server offers, who can call it, and with which record?
   Try it by hand with two accounts, as `references/access.md` says.
3. **Search the dangerous words** listed in the references you read.
4. **Check the failure.** What happens without a session, with an empty value, with a very long one, or when
   another service does not answer?
5. **Try by hand, from the terminal, the list called "Tests"** of the references you read, and check that it is also written as
   automatic tests, if the project has a tool. Those run after the user confirms, as `tracking` says.

**Fix everything you find, in this same task,** and not only the serious problems. Then review again
the part that you changed.
- If the correction changes a criterion, the data, the permissions, or another module, follow "If
  something changes" in `tracking`.
- If an old problem appears next to your change, fix it too, in its own commit.
- `final-audit` comes after this review, and looks again at the complete task. It does not replace it.
- If it cannot be fixed now, for example because there is no corrected version of a package, reduce the
  risk, tell the user, and leave a task.

## After finishing
Add one line to the final message: what you reviewed, what you fixed, and what nobody checked yet. Say
"I found no problems in this review", never "it is secure". If the task touched access, payments,
messages, files, or AI, offer the audit: "Open a new conversation and write *security audit*".

Official pages:
- https://top10.owasp.org/2025/0x00_2025-Introduction/ and https://owasp.org/projects/asvs
- https://www.veracode.com/blog/2026-genai-code-security-report-ai-risk/
- https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html
- https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- https://www.rfc-editor.org/rfc/rfc5737 and https://www.rfc-editor.org/rfc/rfc2606
