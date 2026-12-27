---
name: compliance
description: Finds which privacy and industry rules apply to the product, and turns them into requirements that the code and the documents must meet. Covers personal data, GDPR, the laws of Latin America and other countries, how long data is kept, deactivating and deleting accounts, data incidents, health, payments, finance, minors, AI, ISO 27001, SOC 2, and legal documents such as a privacy policy, terms, cookies, a DPA, or an NDA. Use before a task that collects, shows, shares, tracks, keeps, or deletes data of people, before using their real data or publishing, or when the user asks about a law, a certification, or a legal text.
license: MIT
compatibility: Works with any AI agent. The search of local law needs access to the internet.
metadata:
  author: KinsuLabs
  version: "1.0"
---

# Compliance

Goal: know which rules apply to this product, meet a good base for every country from the first day,
and find the local rules with official sources instead of memory.

```
answers -> inventory of data -> base -> local law -> requirements -> tasks -> review before publishing
```

**This is guidance, not legal advice.** Never say or write that a product "complies", "is
certified", or "is GDPR compliant". Say which requirements are applied, which are missing, and what
a lawyer must confirm.

## When to run it
| Situation | What to do |
|---|---|
| The onboarding asks about countries, sensitive data, minors, and industry | The `stack` skill asks and saves them. Do not research anything yet |
| The first task that touches data of people | Follow "The first time", inside the plan of that task |
| Another task that touches data of people | Follow "In each task" |
| A new country, industry, provider that receives data, or kind of data | Repeat only the part that changed |
| Before real people use the product, and before each publication that changes their data | Follow "Before publishing" |
| The user asks about a law, ISO, SOC 2, or a client asks for a certificate | `references/standards.md`, or `references/local-law.md` |
| The user needs a legal document | `references/legal-documents.md` |
| The task does not touch data of people, such as a color or a public text | Nothing. Close this file |

Data of people is anything connected to a person: name, email, IP address, account ID, photo,
location, order, message, or an identifier of their device. Names replaced by codes still count if
someone can connect them again. A website with a contact form or analytics also has it.

## Where everything lives
| File | What it holds |
|---|---|
| `PROJECT.md`, "Product" table | The four answers: countries, sensitive data, minors, and industry |
| `docs/COMPLIANCE.md` | The inventory, the periods, the requirements with their state, and the sources |
| `docs/DECISIONS.md` | Why something was chosen, as the `tracking` skill says |
| `docs/legal/` | The filled legal documents |

Create `docs/COMPLIANCE.md` from `assets/COMPLIANCE.md` the first time, and `docs/legal/` with the
first document. Never write the data of a real person in them.

Write `docs/COMPLIANCE.md` in the "Documentation" language of `PROJECT.md`, also its titles and the
names of the states. The template is in English. The legal documents use the language of the people
who read or sign them.

## The first time
1. **Read the four answers** in `PROJECT.md`. Ask only about the ones that say `[TO FILL]`, with the
   questions of `.agents/skills/stack/references/01-profile.md`. If the user does not know the
   countries, use the ones where they will offer it first.
2. **Make the inventory** from the code and the plan, not from a general list: which data, of whom,
   why, where it is, who receives it, and when it is deleted. Include the providers of hosting,
   email, payments, errors, analytics, and AI.
3. **Question each piece of data.** If nobody can say what it is for, propose not to ask for it.
4. **Apply the base** in `references/baseline.md`.
5. **Look for the local law** of each country with `references/local-law.md`. If the product has
   health, payments, finance, minors, biometrics, education, or AI that decides about people, read
   also `references/industries.md`.
6. **Write the requirements** in `docs/COMPLIANCE.md`, each one with its source and its state.
7. **Show the user a short summary** in simple words: what applies and why, what this task includes,
   what waits, and what needs a lawyer. The user approves it with the plan of the task.

## In each task
1. Read `docs/COMPLIANCE.md`. In the plan, name the requirements that this task touches.
2. If it adds data, a purpose, a provider, or a period, update the inventory in the same change.
3. Add what applies to the criteria of the plan, so it is tested.
4. If a legal document says something that is no longer true, update it in the same task.

## Before publishing
Do not trust the file: compare it with the code. Look for forms, tables, logs, cookies, calls to
providers, and scheduled deletions that are not in the inventory. Then:
1. Every period has something that really deletes the data, and it was tested with invented data.
2. The legal documents say what the product does, and have no `[ ]` left.
3. The local law was checked in the last six months, and no date in "Dates to watch" has passed.
4. Tell the user what is missing, and which documents no lawyer has reviewed.

| Data | Without a review by a specialist |
|---|---|
| Health, minors, finance, or biometrics | **Stop.** Build and test with invented data. Do not publish with real data until the user confirms that a specialist reviewed it. Write who, when, and what in `docs/COMPLIANCE.md` |
| Any other data of people | Warn once, clearly, and continue if the user decides so. Save it in `docs/DECISIONS.md` |

You cannot give that confirmation, and neither can another AI agent.

## Rules
1. **The law in force wins** over this skill, over a starting value, and over what you remember.
2. **Protection: the strictest wins.** If two countries ask for different levels of security,
   notice, or consent, use the stricter one for everybody, unless it makes the product worse for no
   reason.
3. **Periods do not follow that rule.** One law can ask you to delete and another to keep. Decide by
   kind of data, country, and purpose. Keep only what the law asks for, block it for other uses, and
   delete the rest.
4. **If two obligations cannot be met together, stop.** Show both sources to the user, and ask for a
   lawyer.
5. **Do not invent a law, an article, or a period.** If you cannot open the official source, write
   "not confirmed", and say it.
6. **Separate three things:** a law in force, a law already published that is not applied yet, and a
   proposal. Only the first one is an obligation today.
7. **Separate the product from the company.** The code can delete an account. Only the company can
   sign contracts, train people, name a responsible person, or register with an authority. Tell the
   user which is which.
8. **No real data in development, tests, or examples.** Do not send real data to an AI tool either,
   unless the inventory says that provider receives it.
9. **Do not frighten.** Explain what can happen and how to solve it, in simple words, without fines
   in capital letters.

## Who does what
| Skill | Owns |
|---|---|
| `compliance` | What is required, for whom, for how long, and its source. The legal documents |
| `database` | The tables, the deletion, the audit records, and the copies |
| `security` | The technical protection, and detecting an incident |
| `authentication` | The sessions, the second factor, and the screens to deactivate and delete the account |

If one of those skills is not in the project yet, use the requirement from here and the official
documentation of the technology.

## Before the final message
- The inventory matches the change.
- Each new requirement has a source with a link and a date, or says "not confirmed".
- You did not say that the product complies.
- The user knows what only a person can do: sign, register, review, or decide.
