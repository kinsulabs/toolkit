---
name: project-setup
description: Asks the user what they are building, which languages to use, and how they want to work, and saves the answers in PROJECT.md. Use in part 1 of the onboarding, or when the user asks to set up the project again or to change its product, language, or workflow answers.
license: MIT
metadata:
  author: KinsuLabs
  version: "2.0"
---

# Project setup

Goal: adapt this template to the user with a few questions, once.

## When to run it
| Situation | What to do |
|---|---|
| Part 1 of `ONBOARDING.md` has no mark | Run it, and then go back to that file |
| Part 1 has a mark | Do not run it by yourself. Close this file |
| The user asks to continue part 1, and it says "Left for later" | Run it, even if it has a mark. Ask only what is missing |
| The user asks to set it up again or change an answer | Run "Changing the setup", even if part 1 has a mark |
| You cannot ask questions, such as in an automatic review or as a subagent | Do not run it and do not mark anything. Continue with your task |

## Steps
1. **Look before asking.** Open `PROJECT.md` and find the "Language" and "Workflow" tables, and
   the first two answers of "Product". Then look at the project: the language of the README,
   code, and recent commits, and its branches. Never read secrets.
2. **Ask** the questions below, only for the spaces that are still empty.
3. **Fill the spaces.** Replace each `[TO FILL]` with a short, specific answer. Change
   nothing else in that file. The "Stack" table and the other answers of "Product" belong to
   the `stack` skill.
4. **Check.** Read those answers again. Every space must have the user's answer.
5. **Show the result** in a short list. Say that they can change any answer by asking you.
6. **Mark part 1** in `ONBOARDING.md` and continue there. Do it last, so an interrupted setup
   continues next time.

Leave the changes without a commit, unless the user asks for one. `ONBOARDING.md` says when
to propose the setup commit.

If your harness asks for permission to edit these files, tell the user it is part of the
setup. If you cannot save an answer, say so and leave part 1 without a mark.

## How to ask
- Use the language the user is writing in, and translate the questions and options below.
- Ask all the questions together, in one message. If your harness has a tool for multiple
  choice questions, use it.
- Use simple words. Explain a technical term in a few words the first time.
- Put the recommended option first and mark it. Say that they can answer "recommended" to
  accept all of them. Questions 1, 2, 5, and 6 have no recommendation unless the project
  already shows the answer, so they still need to answer them.
- If the project already shows an answer, make that the recommended option and say why.
- Accept any other answer in their own words. If one is unclear, ask only about that one.
- Do not decide for them. Silence is not an answer.

## Questions

### Product
1. **Will you build a website or a web application?**
   - Website: it presents information, such as a company page, a portfolio, a blog, or a
     landing page
   - Web application: people do things in it, such as signing in, buying, or managing records
2. **What are you going to build, and for whom?** One or two sentences in their own words.

If the user already said what they want to build, propose the answer to question 1 and say why.
If a project has both, such as an application with its own landing page, it is a web
application. This template does not cover mobile applications: if they want one, say so, and
offer a web application that also works well on a phone.

### Language
3. **Which language should the code, comments, commits, and pull requests use?**
   - English (recommended): most libraries and tools use it, so nothing gets mixed
   - The user's language
4. **Which language should the documentation use, such as the README?**
   - The same as the code (recommended)
   - The user's language
5. **Which language will the people who use the product read?**
   - The user's language
   - English
   - Several: ask which ones, and which is the main one

### Workflow
6. **Who works on the project, and who must approve a change before it is joined?**
   - Only me: nobody else approves. Ask nothing more about this
   - A group, and any teammate can approve: ask how many approvals. Recommend one
   - A group, and a specific person must approve: ask for their GitHub username, and for a
     second person who can approve when the first one is the author or is away
   - A company with teams on GitHub, and a specific team must approve: ask for the name of
     the organization, the team, and how many approvals
   - It depends on the part of the project: ask which folders, and who approves each one
7. **Which environments will the project have?** Each one is a branch, and changes move
   through them in order.
   - `development` and `main` (recommended): you build in the first one, and the second is
     what people use
   - `development`, `staging`, and `main`: adds a middle step to test the complete version
     before publishing it
8. **Where will you keep the tasks?** I will ask you for the task before each change, or
   create it if there is none, and it will move to review in `development` and
   close in `main`.
   - GitHub Issues (recommended): it is already next to the code
   - Jira: ask for the project key, such as `ABC`
   - Linear: ask for the team key, such as `ENG`
   - Nowhere: work without tasks
9. **What can I do without asking you each time?**
   - Save commits when each part is finished. Ask before uploading anything to GitHub
     (recommended)
   - Save commits, upload my working branches, and open pull requests
   - Nothing: ask before every commit and every upload

Merging, publishing, and deleting always need their approval. Say it next to question 9.

## Where each answer goes
All the answers go to `PROJECT.md`:

| Table | Space | Value |
|---|---|---|
| Product | Type | Question 1: "Website" or "Web application" |
| Product | What we are building | Question 2, in the user's words |
| Language | Code names and comments | Question 3 |
| Language | Commits, pull requests, and tasks | Question 3 |
| Language | Documentation | Question 4 |
| Language | Product text | Question 5 |
| Workflow | Who approves a change | Question 6, with usernames, team, and number, such as "Team `acme/backend`, 1 approval". For one person: "Nobody else. The user's yes is enough" |
| Workflow | Long-lived branches, in order | Question 7, such as "`development`, then `main`" |
| Workflow | Where the tasks are | Question 8, with the key, such as "Jira, key `ABC`" |
| Workflow | Commits by the AI | Question 9 |
| Workflow | Pushes and pull requests by the AI | Question 9 |

## If the user does not want to answer
Offer only once these two ways out: use the recommended options and answer only the questions
that have none, or leave everything for later. In the second case, leave the spaces empty and
follow "How to follow it" in `ONBOARDING.md`. Each skill knows how to work without an answer.

## Changing the setup
1. Show the current answers.
2. Ask only about what they want to change. If they want to start again, ask all the
   questions, with the current answers as the recommended ones.
3. Change those values, and leave part 1 with its mark. If an answer changed, write the decision in
   `docs/DECISIONS.md`, as `tracking` says. If the type of product changed, tell the user that the
   stack also needs a review, and offer to follow the `stack` skill.
4. If the change affects existing work, such as a new language for the documentation, say
   so. Do not convert anything unless they ask.
5. If they changed the approvals, the environments, or the task tool, remove the marks of the GitHub items in
   `ONBOARDING.md`, and offer to prepare it again.

If the user wants a new setting, add its row to `PROJECT.md`, and write in `RULES.md` when to use it.
Only the maintainers of the toolkit add questions to the skills: the language, workflow, and first
product questions go in this file, and the others in the `stack` skill.
