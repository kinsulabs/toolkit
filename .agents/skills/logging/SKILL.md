---
name: logging
description: Decides what the product writes in its logs, with which fields and level, in development and in production, so that one request can be followed from start to end with its trace ID. Also defines the number that a person sees when something fails, how support finds it, and the alerts that warn before the users do. Use when building something that runs on the server, calls another service, or can fail, when adding or reading a log, when creating an error page or an error answer, or when connecting a monitoring service.
license: MIT
compatibility: The rules work with any language and any AI agent. The included files are for TypeScript, with guides for Next.js and NestJS.
metadata:
  author: KinsuLabs
  version: "1.0"
---

# Logging rules

Goal: when something fails, one number is enough to find what happened, in every part of the system, without asking the
user to repeat it.

```
the person sees 7F3A-92C1 -> the log with that error_ref -> its trace_id -> every log of that request
```

## Before you start
1. **Look at what exists.** If the project already has a logger, use it and keep its format. Say what is missing from this
   skill, and let the user decide. Never add a second logger.
2. **If there is none,** include it in the plan of the first task that adds code to the server: the packages, the files, and
   why. It needs no account. Next.js: `references/nextjs.md`. NestJS: `references/nestjs.md`. For another technology, use its
   usual structured logger and OpenTelemetry, with the fields of section 2.
3. **The service that receives the logs is another step,** and it needs an account. Follow `references/monitoring.md` when the
   user asks for it, or before the first publication for real users.

A change that only touches the screen, or a minimal change of `tracking`, does not need this skill.

## Related skills
| Topic | Skill | If you cannot find it |
|---|---|---|
| Temporary logs to find an error | `debug` | Remove them before the final message |
| Which times are good, and the report of performance | `performance` | Only write the duration |
| The table that says who changed what | `database`, section 4 of `references/deletion-and-audit.md` | Do not use the logs as proof |
| What must never leave the server | `security`, section 3 | A simple message and the number, nothing else |
| How long the logs are kept, and the notice of the provider | `compliance` | Ask the user |
| Keys of the monitoring service | `secrets` | Never write one in the code or the chat |

## 1. Three different things
| | Answers | Lives in | Can it be lost? |
|---|---|---|---|
| **Log** | What happened in this request? | The monitoring service | Yes, a few |
| **Audit** | Who changed this record? | A table of the database | No. If it fails, the action is not saved |
| **Alert** | Does someone have to act now? | The monitoring service | No |

An important action, such as changing a role, writes the audit **and** a log. Never show the logs to a customer as an audit.

## 2. What each log has
**One JSON object in one line,** written to the standard output. The hosting collects it: the application does not manage files.

| Field | What it has | When |
|---|---|---|
| `time`, `level`, `message` | When, in UTC, how serious, and a short fixed text | Always |
| `service`, `environment`, `version` | Which application, where, and which commit | Always |
| `trace_id`, `span_id` | The request it belongs to | Always. The logger adds them |
| `event` | What happened: `orders.create`, `email.send` | Always, in the ones you write |
| `outcome`, `duration_ms` | `success` or `failure`, and how long it took | When a piece of work ends |
| `user_id`, `company_id` | The internal IDs, never the name or the email | When they are known and help |
| `method`, `route`, `status` | `GET`, `/orders/[id]`, `200` | The log of a request |
| `db_ms`, `db_queries`, `cache` | Time in the database, number of queries, `hit` or `miss` | The log of a request |
| `error_ref`, `err` | The number that the person saw, and the error with its cause | When it fails |

- **`message` never changes.** The data goes in fields: `{ order_id: 7 }, 'orders.create'`, not `` `Order ${id} created` ``.
  This way it can be searched and counted, and a text from outside cannot invent a false line.
- **`route` is the pattern,** not the real address, which can have an email or a token.
- **The same names in the whole project.** Not `userId` in one file and `user` in another.
- The size of the answer is not here. The hosting and the browser already measure it.

## 3. Which level
| Level | When | Example |
|---|---|---|
| `error` | The product failed, and someone must correct it | The database does not answer |
| `warn` | It was rejected or saved by a second option, and many together mean a problem | Validation failed, permission denied, limit reached, a second attempt worked |
| `info` | Something normal ended | A request, a job, a payment |
| `debug` | A step that only helps the person who builds it | Which rule was applied |

**A mistake of the person is not an `error`.** A wrong password or an empty field is `warn`. If `error` has normal things,
nobody looks at it any more.

## 4. How much, in each environment
| | Development | Staging | Production |
|---|---|---|---|
| Level | `debug`: everything | `info` | `info` |
| Requests and pieces of work | The steps inside too | One log when each one ends | One log when each one ends |
| Errors | Complete | Complete | Complete, once |
| Browser | Its console, in the terminal | Only its errors, if there is a tool | Only its errors, if there is a tool |
| Where they are read | The terminal | The monitoring service | The monitoring service |

- **Staging uses the level of production.** If something cannot be understood there, it will not be understood in production.
- In automatic tests, use `LOG_LEVEL=silent`, so the result can be read.
- `LOG_LEVEL` changes the level without touching the code. To investigate something in production, raise it to `debug` for a
  short time, with the yes of the user, and return it. It can cost more.
- **Do not reduce production to only errors.** The log of the requests that worked shows what the person did before, and since
  when it is slow. If the cost grows, first save fewer of the successful ones. Never fewer `warn` or `error`.

## 5. What to write, and where
Write at the **borders** of the system. Between them, only what explains a decision.

| Place | Log |
|---|---|
| Each request to an endpoint | One, when it ends |
| Server actions, and data that a page needs | One, when it ends |
| Calls to another service: payments, email, AI | One, with its duration and result |
| Background and scheduled jobs | One, with how many records it changed |
| Messages of a provider (webhooks) | One, with the ID of the message, and if it was repeated |
| Access: denied, limit reached, change of role or permission, export of data, entering as admin | One, with `event` starting with `security.` |
| Start of the application | One, with the version. Never the variables |
| An error | One, where it is handled |

- **One log at the end,** with everything, is better than five along the way.
- **Each error is written once.** Whoever only passes it does not write it. If not, one failure looks like four.
- **Inside a loop, count.** Write one log with the total, not one for each element.
- **If an error was hard to find,** propose the log that would have shown it, as a normal change.
- **If the log fails, the product continues.** Never make a person wait for the monitoring service.
- **In the code, only the logger.** No `console.log`. The only exception are the temporary `TEMP-DEBUG` logs of `debug`, which
  are never in a commit.
- In the browser, do not write logs in production: anyone can read them.

## 6. The trace ID
It is born with the request, and goes with it to every server, job, and service of the project.
1. **Use the W3C standard,** the header `traceparent`, through OpenTelemetry. Do not invent another ID, because the tools
   already understand this one.
2. **The first server that the internet reaches creates it.** Do not accept one that comes from outside: anyone could repeat
   it and mix their requests with others. The servers behind it do accept it.
3. **Send it only to the servers of the project,** not to other companies.
4. **A job that starts later** saves the `trace_id` of the request that created it, in a field called `parent_trace_id`.
5. **It is not a key.** It never decides who someone is or what they can see.

## 7. The number that the person sees
**A short reference, such as `7F3A-92C1`: the last 8 characters of the trace ID, in upper case.** The complete one has 32,
and nobody can read it on the phone. The end is used because it is the random part.

| What failed | Which number the screen shows |
|---|---|
| An endpoint | `reference`, in the answer |
| A page of Next.js, or a server action that nobody caught | `error.digest`, exactly as it comes |
| Only the browser | One created there, **only if the error was sent** to a tool that saves it |
| Page not found (404), or no permission | None. Nothing failed |
| The server does not answer | None. The hour is enough |

- **Never show a number that is not in the logs.** It gives false hope, and support finds nothing.
- The answer of an endpoint follows the standard "Problem Details":
  `{ "title": "Internal error", "status": 500, "reference": "7F3A-92C1" }`.
- **The person sees:** what happened in simple words, what they can do, and the number with a button to copy it. Never the
  message of the error, the stack, or the name of a service.
- The number gives no access to anything, so it can go in an email or a chat.

**Without a design for the error pages,** ask once how the user wants them, when the first screen is built. Recommend a simple one:
the logo, the text, the number, and a button to try again or go back. Do not leave the default page of the framework or the
hosting.

## 8. Find a request
When the user, support, or `debug` has a number:
1. Search `error_ref` with that number. In development, look in the terminal. In production, in the monitoring service: if you
   have no access, give the user the exact search.
2. Take the `trace_id` of that log, and search it in **all** the services.
3. Read the result in order of time: what entered, what each part did, and where the first failure is.

- A number without a hyphen, such as `211487147`, comes from Next.js. It is the same for the same error, so ask also for the hour
  and the account.
- **If they only have a `trace_id`,** start at step 2. If they have nothing, search by `user_id`, `route`, and hour.
- If it is not there, say so. Check the hour, the environment, and how many days the logs are kept.

## 9. What is never written
- Passwords, codes, tokens, cookies, keys, headers of access, and complete cards.
- Names, emails, phones, documents, health data, and the content of messages, forms, or requests to an AI model.
- The complete body of a request or an answer. Choose the fields one by one.
- The IP address, unless `security` needs it.

The logger hides some fields by their name, but **it is a net, not a permission:** it does not read the messages or deep fields.
The errors of a database or of another service can carry this data inside, so pass them through the files of `assets/`.

If something private was already written, treat it as `secrets` or `references/incident.md` of `security` say. Correct the code
first, and then ask for the deletion in the provider.

**How long:** 30 days for the logs of the application, unless `compliance` says something else. The ones of `security.` follow the
period of the security logs of `compliance`, so send them to a place that keeps them that long. These 30 days are a starting value
of KinsuLabs, not a standard.

## Before you show the change
- [ ] Each new endpoint, action, job, and call to another service writes one log when it ends, also when it fails.
- [ ] You called it by hand, saw the log, and found it by its `trace_id`.
- [ ] You caused one failure: the number of the answer is in the logs, and the answer says nothing else.
- [ ] No private data, not even in that error.
- [ ] There is no `console.log`.

In the final message, add one line: what is written now, and how to find it.

## References
Open one only when you need it:

| File | When |
|---|---|
| `references/nextjs.md` | You are adding the logger to Next.js, or creating its error pages |
| `references/nestjs.md` | You are adding the logger to NestJS, or to a separate API |
| `references/monitoring.md` | You are connecting a service, creating alerts, or preparing the first publication |
| `references/sources.md` | Someone asks where these rules come from |
