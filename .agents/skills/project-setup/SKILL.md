---
name: project-setup
description: Asks the user a few questions and saves their answers in PROJECT.md. Use when the setup box in AGENTS.md is empty, or when the user asks to set up the project again or to change its language or workflow settings.
license: MIT
metadata:
  author: KinsuLabs
  version: "1.3"
---

# Project setup

Goal: adapt this template to the user with a few questions, once.

## When to run it
| Situation | What to do |
|---|---|
| The setup box in `AGENTS.md` is empty: `[ ]` | Run it before the user's task |
| The box has an X: `[x]` | Do not run it. Close this file |
| The user asks to set it up again or change an answer | Run "Changing the setup", even if the box has an X |
| You cannot ask questions, such as in an automatic review or as a subagent | Do not run it and do not mark the box. Continue with your task |

## Steps
1. **Keep the user's request.** If they asked for something, say that you will do it right
   after a short setup.
2. **Look before asking.** Open `PROJECT.md` and find the "Language" and "Workflow" tables. Then
   look at the project: the language of the README, code, and recent commits, and its
   branches. Never read secrets.
3. **Ask** the questions below, only for the spaces that are still empty.
4. **Fill the spaces.** Replace each `[TO FILL]` with a short, specific answer. Change
   nothing else in that file. Leave "Stack" as it is, because it belongs to `setup/stack.md`.
5. **Check.** Read both tables again. Every space must have the user's answer.
6. **Mark the box** in `AGENTS.md`: change `[ ]` to `[x]`. Do it last, so an interrupted
   setup continues next time.
7. **Show the result** in a short list. Say that they can change any answer by asking you.
8. **Offer to prepare GitHub.** See "Preparing GitHub".
9. **Continue with the user's request.**

Leave the changes without a commit, unless the user asks for one. Tell them that their
team needs this commit to receive the same setup.

If your harness asks for permission to edit these files, tell the user it is part of the
setup. If you cannot save an answer, say so and leave the box empty.

## How to ask
- Use the language the user is writing in, and translate the questions and options below.
- Ask all the questions together, in one message. If your harness has a tool for multiple
  choice questions, use it.
- Use simple words. Explain a technical term in a few words the first time.
- Put the recommended option first and mark it. Say that they can answer "recommended" to
  accept all of them. Questions 3 and 4 have no recommendation unless the project already
  shows the answer, so they still need to answer them.
- If the project already shows an answer, make that the recommended option and say why.
- Accept any other answer in their own words. If one is unclear, ask only about that one.
- Do not decide for them. Silence is not an answer.

## Questions

### Language
1. **Which language should the code, comments, commits, and pull requests use?**
   - English (recommended): most libraries and tools use it, so nothing gets mixed
   - The user's language
2. **Which language should the documentation use, such as the README?**
   - The same as the code (recommended)
   - The user's language
3. **Which language will the people who use the product read?**
   - The user's language
   - English
   - Several: ask which ones, and which is the main one

### Workflow
4. **Who works on the project, and who must approve a change before it is joined?**
   - Only me: nobody else approves. Ask nothing more about this
   - A group, and any teammate can approve: ask how many approvals. Recommend one
   - A group, and a specific person must approve: ask for their GitHub username, and for a
     second person who can approve when the first one is the author or is away
   - A company with teams on GitHub, and a specific team must approve: ask for the name of
     the organization, the team, and how many approvals
   - It depends on the part of the project: ask which folders, and who approves each one
5. **Which environments will the project have?** Each one is a branch, and changes move
   through them in order.
   - `development` and `main` (recommended): you build in the first one, and the second is
     what people use
   - `development`, `staging`, and `main`: adds a middle step to test the complete version
     before publishing it
6. **Where will you keep the tasks?** I will ask you for the task before each change, or
   create it if there is none, and it will move to review in `development` and
   close in `main`.
   - GitHub Issues (recommended): it is already next to the code
   - Jira: ask for the project key, such as `ABC`
   - Linear: ask for the team key, such as `ENG`
   - Nowhere: work without tasks
7. **What can I do without asking you each time?**
   - Save commits when each part is finished. Ask before uploading anything to GitHub
     (recommended)
   - Save commits, upload my working branches, and open pull requests
   - Nothing: ask before every commit and every upload

Merging, publishing, and deleting always need their approval. Say it next to question 7.

## Where each answer goes
All the answers go to `PROJECT.md`:

| Table | Space | Value |
|---|---|---|
| Language | Code names and comments | Question 1 |
| Language | Commits, pull requests, and tasks | Question 1 |
| Language | Documentation | Question 2 |
| Language | Product text | Question 3 |
| Workflow | Who approves a change | Question 4, with usernames, team, and number, such as "Team `acme/backend`, 1 approval". For one person: "Nobody else. The user's yes is enough" |
| Workflow | Long-lived branches, in order | Question 5, such as "`development`, then `main`" |
| Workflow | Where the tasks are | Question 6, with the key, such as "Jira, key `ABC`" |
| Workflow | Commits by the AI | Question 7 |
| Workflow | Pushes and pull requests by the AI | Question 7 |

## Preparing GitHub
The answers to questions 4, 5, and 6 need changes on GitHub: the approvals, the branches,
their protections, and the connection with the tasks. After you mark the box, offer to do it now. If the user
agrees, follow `setup/github.md` and `setup/tasks.md`. If not, continue. The checklist in
`ONBOARDING-PREREQUISITES.md` keeps it pending.

## If the user does not want to answer
Offer to use the recommended options, and ask only questions 3 and 4. If they still say no, mark
the box with an X and leave the spaces empty. Each skill knows how to work without an
answer. Tell them that they can ask for the setup whenever they want.

## Changing the setup
1. Show the current answers.
2. Ask only about what they want to change. If they want to start again, ask all the
   questions, with the current answers as the recommended ones.
3. Change those values, and leave the box with its X.
4. If the change affects existing work, such as a new language for the documentation, say
   so. Do not convert anything unless they ask.
5. If they changed the approvals, the environments, or the task tool, remove the marks of the GitHub part in
   `ONBOARDING-PREREQUISITES.md`, and offer to prepare it again.

To add a new setting, add its row to `PROJECT.md`, and its question and its row here. The questions
stay in one place.
