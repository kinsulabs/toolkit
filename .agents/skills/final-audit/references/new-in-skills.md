# What is new in the skills

The skills change with "update toolkit". A new rule applies to the new work, but the project was built before it, and the user never decided if
they want it in what already exists. This finds it, and recommends it.

**Only when the user says "final audit" or "security audit".** Never in the audit that each task has at its end.

## 1. From which version
Each package of skills has its versions in one file, the newest first: `.agents/TOOLKIT.md`, and `.agents/GOLD-WEIGHTS.md` if the project
has it. Look in "Workflow and skills" of `docs/DECISIONS.md` for this line, which says what was already reviewed with the user:

```
- **Skills reviewed:** toolkit 1.9.0 (security 1.9.0), Gold Weights 1.2.0 (security 1.2.0) · 2026-12-30
```

The number outside the parentheses is for all the categories, and the one inside is only for security. For security, use the newest of the two.

If the line or a part of it is missing:
- **`TOOLKIT.md`:** start after the version with which the project was created. The first command gives the oldest commit in its last line, and the
  second one shows the file of that moment:
  ```
  git log --diff-filter=A --format=%h -- .agents/TOOLKIT.md
  git show <commit>:.agents/TOOLKIT.md
  ```
  If Git does not have that history, start with the oldest entry, and say it.
- **`GOLD-WEIGHTS.md`:** start with its oldest entry, because those skills can arrive when the project already exists.

If the file has no version after that one, say in one line that there is nothing new, and finish.

## 2. What to recommend
Read only the entries after that version: "New", "Changed", and "After updating". For each point:
1. **Does it apply?** Leave out what the project does not have, such as payments, and what only changes how you work. That one already applies.
2. **Did the user decide it?** Search `docs/DECISIONS.md`, `RULES.md`, and `PROJECT.md`. If they accepted, changed, or rejected it, leave it out.
3. **Does the project already do it?** Open the skill, read the complete rule, and look at the code. If it does, leave it out.
4. What remains is a recommendation. Say what the project has today, with its file, and not only what the rule says.

With "security audit", look only at the points about security: attacks, access, sign-in, secrets, private data, and dependencies.

## 3. How to show it
After the table of the audit, in the same message, and apart from it: these are not errors. Group them by category, such as security, database, tests,
design, or speed, with the most useful one first:

<example>
**New in the skills since 1.6.0.** You have not decided these yet:

| | Category | What is new | Your project today | I recommend |
|---|---|---|---|---|
| 1 | Speed | The lists are always divided in pages (1.7.0) | `app/orders/page.tsx` loads all the orders | Yes, before you have more customers |
| 2 | Support | Each error shows a short number to find it (1.7.0) | The error page has no number | Yes |
| 3 | Addresses | Always in English (1.8.0) | `/precios` is already published | Not now: it needs redirects, and works well |

Which ones do you want? You can say "the recommended ones", "none", or the numbers.
</example>

- Say the real cost if there is one, such as a migration, a redirect, or a payment.
- **Change nothing without a yes.** A yes to correct the errors of the audit does not include these.

## 4. After the answer
| The user says | What to do |
|---|---|
| Yes | Write the decision as "Pending", and propose a task for each category, with its own plan, as `tracking` says. Never mix it with the task that you audited |
| No | Write the decision with its reason, so that nobody offers it again. If it goes against a rule of a skill, propose the rule in `RULES.md` |
| Later | Write it as "Pending", with what is missing. Do not offer it as new again |
| Nothing | Write nothing. The next audit shows it again |

When they answered all of them, update the line "Skills reviewed" with the newest version of each file. After a "security audit", change only the
numbers of security. Save it as a minimal change of `tracking`, or in the branch of the task if it is still open.
