# Block 1: Profile

Only for web applications. These answers choose the recommendations of all the other blocks.
Ask questions 1 and 2 together, and then only the ones that apply.

## 1. How much experience do you have building software?
- **Beginner:** you are starting, or you build mostly with the help of AI.
- **Intermediate:** you have published a project and understand the frontend, the backend,
  and the database.
- **Advanced:** you have run applications in production, with servers, containers, or queues.

If a team will work on the project, ask for the level of the people who will maintain it.
Do not guess the level from the way the user writes.

Save it in "Experience level". In "Why", write who the level describes, such as "Two people
who maintain the project".

## 2. How will people get access to the product?
They can choose more than one.

| Answer | Then ask |
|---|---|
| **Internal use.** It is not sold | If the company already has accounts in Microsoft 365, Google Workspace, Okta, or a similar service. If it does, recommend entering with that account (SSO). If not, people enter by invitation. There is no public sign-up and no payment |
| **Free and open.** It is not sold | If people need an account |
| **Subscription.** They pay every month or year | Nothing here. Block 5 decides how to charge |
| **One payment.** They pay once | Nothing here. Block 5 decides how to charge |
| **External license.** Another system assigns it, and this product only checks it through an API | See "External license" below |
| Another one | Let them explain it in their own words |

Do not ask for prices, plans, or a budget.

**External license.** Ask:
- Which system issues the licenses.
- If each license belongs to a person or to a company.
- What happens if that API does not answer: block the access, or allow it for a limited time.
  Recommend a limited time, so a failure of the other system does not stop everyone.

Tell the user that the license is always checked on the server, never only in the browser. Its
key is a secret: do not ask for it.

Save the answer in "How people get access", such as "Subscription, public sign-up",
"Internal use, with the Microsoft account of the company", or
"External license from <system>, one for each company, 24 hours without the API".

## 3. Will several companies use it, each one with its own separate data?
These are often called tenants. Ask it only if it is possible, such as when they sell to
companies or the license belongs to a company. For internal use in one company, save "No".

Save "Yes" or "No" in "Several companies with separate data". Block 3 decides how to separate
the data.

## 4. Will people have different roles?
A role says what each person can see and do. Skip it if there are no accounts.

If the answer is yes, ask which ones and what each one can do. If they do not know, propose
only a few, because each role is one more thing to build and check:

| Case | Propose |
|---|---|
| Internal use, or personal accounts | **Admin** manages the people and the settings. **Member** uses the product |
| Several companies | Inside each company: **Owner**, **Admin**, and **Member**. Also a **Platform admin**, for the people who run the product |

Save each role with what it can do, such as "Admin: manages people and settings. Member: uses
the product". If there are no roles, save "All users have the same access".

## Before the path: where the users are, and which data they give
Ask these four together, in every web application. They decide which rules the product must follow.
Do not search for any law now: the `compliance` skill does it when a task needs data of people.

1. **In which countries will the people who use it live, and where is the business registered?** If
   they do not know, ask where they will offer it first.
2. **Will it have sensitive data?** Such as health, bank accounts, religion, sexual life, ID documents,
   or the face or voice to recognize a person.
3. **Can people under 18 use it?**
4. **Is it for an industry with its own rules?** Such as health, finance, insurance, education, or the
   government.

Save them in "Countries", "Sensitive data", "Minors", and "Regulated industry" of the "Product"
table, such as "Users: Colombia and Mexico. Business: Colombia". If the answer to the second or the
third is yes, or the industry is health or finance, say once that a specialist must review the
product before it uses real data, and continue.

## 5. Quick or detailed?
- **Quick (recommended):** you answer a few questions about the product, and I propose a
  complete stack that you accept or change.
- **Detailed:** we choose each technology together, block by block.

Continue as "Which path to follow" in the `stack` skill says.
