---
name: secrets
description: Rules for passwords, API keys, tokens, encryption keys, and .env files, including what counts as a secret, where each one goes, how to organize .env by sections, how to ask the user for a value without seeing it, secrets managers such as Infisical or Doppler, and what to do after a leak. Use before adding, changing, checking, or removing an environment variable or a credential, creating or editing a .env or .env.example file, connecting a service that needs a key, or when a secret appears in the chat, the code, or Git.
license: MIT
compatibility: The script needs Node.js 22.12 or later. Works on Windows, macOS, Linux, and WSL, with any AI agent that can run commands.
metadata:
  author: KinsuLabs
  version: "1.0"
---

# Secrets rules

Goal: the application gets every secret it needs, only the user sees the values, and anyone can
tell what each variable is for.

## Order of work
1. Decide if the value is a secret, and where it goes, with sections 2 and 3.
2. Describe it in `.env.example`, and add it to `.env` with the script.
3. Ask the user to fill it, with the answer of section 5.
4. Check that it is filled and that it works, without seeing it.

## Related skills
| Topic | Skill | If you cannot find it |
|---|---|---|
| Running commands and asking for authorization | `terminal` | Ask before changing or deleting anything |
| `.env` links in worktrees | `workflow`, in `references/parallel-agents.md` | Link the `.env` of the main folder. Never copy it |
| Local databases and other services | `docker` | Ask before deleting data |
| Which secrets manager the project uses | `stack`, and "Secrets" in `PROJECT.md` | Ask the user |

If "Secrets" is still `[TO FILL]`, use the local `.env` and say so.

## 1. What never changes
- Never ask for a secret in the chat, and never write one there. This includes a part of it, its
  first letters, or its length.
- Never create a secret yourself: no passwords, keys, or tokens. Give the user the way to create
  it in their own terminal or on the page of the service. You can ask for user names and other
  data that is not secret.
- Never open `.env`, search inside it, or run something that prints values, such as `printenv`,
  `docker compose config`, or the `get` and `export` commands of a secrets manager. Use the script
  of section 4, which only shows names, lines, and states.
- Never create another file to receive a secret or to keep a copy: no `.env.temp`, `.env.backup`,
  `.env.local`, or `secrets.txt`. The user writes it in the real place.
- Never put a real secret in the code, `.env.example`, tests, documentation, tasks, commits,
  screenshots, addresses (URLs) that people open, or commands.
- Without the user's yes, do not change or delete a value that already exists.

## 2. Kinds of secrets
| Kind | Examples | How the user gets it | If it changes |
|---|---|---|---|
| Password | Database, email server | Creates it, as section 5 says | The service must change it too |
| API key or token | Stripe secret key, Resend key | The page of the service | The old one stops working |
| Address with a password | `DATABASE_URL` | The page of the service, or a local password | The same as its password |
| Secret of a login provider | Google client secret | The page of the provider | People cannot sign in with it until both sides match |
| Cryptographic: signs | `BETTER_AUTH_SECRET`, JWT keys | Creates it, as section 5 says | Everyone may have to sign in again |
| Cryptographic: verifies messages | Stripe webhook secret | The page of the service | Its messages are rejected until both sides match |
| Cryptographic: encrypts | The key that protects saved data | Creates it, as section 5 says | **The old data can no longer be read.** Never change it without a plan to encrypt that data again |
| Private key or certificate | `*.pem`, `*.key` | The service, or the reverse proxy creates it | Whatever trusts it must receive the new one |
| Access for machines | Token of the secrets manager, or for deployments | The page of the service | Automatic processes stop until it is updated |
| Personal | The user's own passwords, SSH keys, recovery codes | It already belongs to them | It never enters the project |

- **Not secrets:** user names, ports, public addresses, client IDs, and keys that the service
  calls public or "publishable". They go in `.env` too, but you can write them. User names and
  emails of real people do not go in `.env.example`, because it is shared.
- **Not sure:** treat it as a secret and check the official page. The name is not enough: in
  Supabase, `sb_publishable_` can be in the browser and `sb_secret_` cannot.
- **One key, one use.** Do not use the same key to sign and to encrypt, or in two environments.
- **Least access.** Ask for a key with only the permissions the task needs, and for the test one,
  not the real one, on the computer.

## 3. Where each one goes
| Value | Without a secrets manager | With a secrets manager |
|---|---|---|
| Secrets the application uses on the computer | `.env` | The manager, in its development environment |
| Password of a service that only runs on this computer | `.env` | `.env`. Docker Compose reads it there, and nobody else needs it |
| Values that are not secret | `.env` | `.env` |
| Secrets of `staging` and `main` | The variables panel of the hosting. On an own server, a `.env` that the user writes there | The manager, which sends them to the hosting |
| The access to the manager itself | Does not apply | The login of its CLI, or the hosting. It can never be inside the manager |
| Keys that encrypt saved data | The hosting, with a copy in the user's password manager | The key service of the cloud if there is one, or the manager. Always with a copy in another place |
| Personal ones | The user's password manager | The same. Never in the one of the project |

- Each secret lives in one place for each environment. If it is in the manager, take it out of
  `.env`, or the two will be different one day.
- Secrets of `staging` and `main` never go on the computer, and each environment has its own.
- For automatic processes, such as GitHub Actions, prefer temporary access without a saved key
  (OIDC) if both services support it.
- If the project uses a secrets manager, read `references/manager.md`.

## 4. The .env files
| File | Who writes it | In Git |
|---|---|---|
| `.env.example`: every variable, explained and without secrets | You | Yes |
| `.env`: the real values | The user writes the secrets, and the script adds the rest | Never |

There is one real `.env` for each application, in the folder where that application reads it.
Usually it is the root. Worktrees link to it.

### Format
```
# ===== Database =====

# Password of the local database
# For: local database | Added: 2026-12-26 | Value: secret in .env
# Get it: create it with the command of the agent
POSTGRES_PASSWORD=

# ===== Payments =====

# Secret key of Stripe, in test mode
# For: feat/15-payments | Added: 2026-12-26 | Value: secret in .env
# Get it: https://dashboard.stripe.com/test/apikeys
STRIPE_SECRET_KEY=
```

- **Section:** the same name as the part in the "Stack" table of `PROJECT.md`. Use `Application`
  for what does not belong to any. All the variables of a part go together.
- **For:** the branch or the task that needs it, or what it is for if there is none.
- **Added:** the date of today, taken from the computer.
- **Value:** exactly `not secret`, `secret in .env`, or `secret in manager`.
- Write the comments in the language of the documentation, as the `language` skill says. The words
  `For:`, `Added:`, and `Value:`, and the three values, stay in English, because the script reads
  them.
- A value that is not secret and is the same for everyone goes already filled, such as a port.

### The script
Run it from the root of the project. Add `--dir <folder>` if the `.env` is in another one.

`node .agents/skills/secrets/scripts/env-file/env-file.mjs <command>`

| Command | What it does | Needs a yes |
|---|---|---|
| `check` | Shows the line and the state of each variable, and what to review | No |
| `sync` | Adds to `.env` the variables of `.env.example` that are missing, in their section. It never changes the ones that exist | No, but say what it added |
| `set <NAME> <value>` | Fills an empty variable that is not secret, such as a user name | No, if the user gave you the value |
| `present <NAME>...` | Says if a secrets manager delivered each variable | No |

- To add a variable, write it in `.env.example`, then run `sync` and `check`.
- To change or delete one that exists, use `check` to find the line and ask the user to do it.
- If `check` says that a variable is not in `.env.example`, another branch may have added it. Do
  not propose deleting it until you know.
- If the script stops, it wrote nothing. Follow its message, and never edit `.env` in another way.
- If Node.js is missing, read `setup/computer.md`. Until then, give the user the lines to paste in
  `.env`, with the secrets empty.

## 5. Asking the user for a value
Run `check` right before you answer, because the lines move when the file changes. Use this
format, translated to the language of the conversation:

<example>
I need 2 values to continue. Write them yourself in the file, not in this chat.

**File:** `C:\projects\myapp\.env`

| Line | Find | What it is | Where to get it |
|---|---|---|---|
| 10 | `POSTGRES_PASSWORD=` | Password of the local database | Create it with the command below |
| 18 | `STRIPE_SECRET_KEY=` | Test key to charge payments. It starts with `sk_test_` | https://dashboard.stripe.com/test/apikeys |

1. Write each value right after the `=`, without spaces, and do not add or delete lines.
2. Save the file.
3. Write "ready" here. I will check that they are filled without seeing them.

To create the password, run this in your own terminal and copy the result into the file:
`node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`
</example>

- Give the full path, the line, and the name. If they do not match, the name is the right one.
- Say how the value looks only if the official page says it, such as `sk_test_`.
- Ask for everything the current step needs in one message, and nothing for later steps.
- The command of the example creates a value with only letters and numbers. Use it for passwords
  and cryptographic keys, unless the official page of the tool asks for another format. You never
  run it: its result would stay in the conversation.
- If a value from a service has `$`, `#`, a quote, or a space, tell the user how the tool that
  reads it needs it written. Next.js and Docker Compose read `$` in different ways.
- Ask only for user names and other data that is not secret in the chat, and write them with `set`.

**When the user says "ready":** run `check`. If something is empty or has an example text, repeat
only that line, with its new number. If everything is filled, test the connection in a way that
does not print the value, and show the result. Filled does not mean correct.

## 6. In the code
- Read the variables in one place, and check them when the application starts. If one is missing,
  stop with an error that says its name, never its value.
- Do not write a default value for a secret. The application would work with a key that everyone
  knows.
- Never give a secret a name that sends it to the browser, such as `NEXT_PUBLIC_` or `VITE_`.
- Do not show secrets in logs, errors, or answers of the API.
- In tests, use values that are clearly invented, such as `test-only`.

## 7. Local databases
- A database in Docker reads its password only the first time, when its volume is empty. Changing
  it later in `.env` does not change it in the database, and the connection fails. The user must
  change it in both, or you follow the `docker` skill to delete the volume and start again.
- Temporary databases do not use the real password. The `docker` skill gives them a public one.
- `supabase status` shows the keys of the local Supabase. They only open the copy on this computer,
  so you can run it, but do not repeat them.
- Do not write `DATABASE_URL` with the real password in a command. If a program needs another
  address for a permanent service, ask the user how they want to do it.

## 8. Changing and removing secrets
- Change one when it was exposed, when someone with access leaves, or when the service asks for
  it. For the others, propose dates only if the user wants them.
- To change one without stopping the application: create the new one, put it in its place, check
  that it works, and only then turn off the old one. Before that, see "If it changes" in section 2.
- When the project stops using a service, ask the user to turn off its key on the page of the
  service, and then to delete its lines in `.env`. You delete them in `.env.example`.

## 9. If a secret was exposed
It counts as exposed if it appeared in the chat, the output of a command, a log, a commit, a
screenshot, or the browser, even for a moment and even in a private repository.

1. **Stop, and do not repeat it.** Say its name and where it appeared. Do not use it, even if the
   user pasted it for you.
2. **Turn it off first.** Ask the user to cancel or replace it on the page of the service, and give
   them the link. Deleting the message or the file is not enough.
3. **Put the new one in its place,** with section 5, and check that it works.
4. **Look for its use.** Suggest that the user reviews the activity of the service, above all if
   it was a real key.
5. **Clean.** Take it out of the code. If it is in Git, follow the `git` skill. Once it is turned
   off, rewriting the history is usually not needed, and it is never the first step.
6. **Say why it happened,** and propose how to avoid it.

A password that only opens a database on this computer has less risk. Say so, and let the user
decide if they change it.

## After finishing
Tell the user which variables you added, in which section and line, which ones are still empty,
and what they must do outside the project, such as turning off an old key.

These rules guide the agent, but they are not a lock. A program that the agent runs can read
`.env`. That is why the real secrets of `main` never go on the computer.

Official pages:
- https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
- https://cheatsheetseries.owasp.org/cheatsheets/Key_Management_Cheat_Sheet.html
- https://csrc.nist.gov/projects/key-management/key-management-guidelines
- https://12factor.net/config
- https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository
- https://nextjs.org/docs/app/guides/environment-variables
- https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/
