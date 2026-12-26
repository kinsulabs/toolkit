# Block 2: Application

## 1. Frontend: what the user sees and touches
| Level | Recommend | Why |
|---|---|---|
| All | Next.js | It is made with React and TypeScript, and it can also hold the backend |

Other options: another one, or no frontend, such as an API.

## 2. UI library: ready components such as buttons and forms
Skip it if there is no frontend.

| Level | Recommend | Why |
|---|---|---|
| All | shadcn/ui | The code of each component stays in the project, so the user and the AI can change it |

shadcn/ui needs React. If the frontend uses something else, say so and ask which library
they prefer. Other options: another one, or none.

## 3. Backend: the logic and the access to the data
| Level | Recommend | Why |
|---|---|---|
| Beginner, intermediate | Next.js, the same project | One project to build, publish, and understand |
| Advanced | NestJS | Clear structure, many built-in tools, and still TypeScript, which helps the AI follow the same patterns |

- If the frontend is not Next.js, do not offer Next.js only for the backend. Recommend
  NestJS, and tell a beginner that it is a second project to maintain.
- Other options: another one, or no backend.

## 4. Frontend cache: data the browser keeps to avoid asking for it again
Skip it if there is no frontend.

| Level | Recommend | Why |
|---|---|---|
| All | TanStack Query | It avoids repeated requests and keeps the screen up to date |

- Tell the user that Next.js already loads and caches data on the server. TanStack Query is
  for screens that ask for data from the browser, such as filters or lists that refresh.
- Other options: another one, or none.

## 5. Internationalization: showing the product in several languages
Read "Product text" in the "Language" table of `PROJECT.md`. If it already lists several
languages, do not ask if they need it, only which library. If not, ask: "Will the product be
in more than one language, now or soon?" If the answer is no, save "Not used".

| Frontend | Recommend | Why |
|---|---|---|
| Next.js | next-intl | It is made for Next.js: translated texts, dates, and an address for each language |
| Another one | The maintained library that its official documentation recommends | Each framework has its own. Look for it, and show the page where you found it |

- If they need it and "Product text" has only one language, say so, and ask which languages
  the product will have. Update that row only with their answer.
- Other options: another one.

Official pages:
- https://nextjs.org/docs
- https://ui.shadcn.com/docs
- https://docs.nestjs.com
- https://nextjs.org/docs/app/guides/client-side-data-fetching
- https://nextjs.org/docs/app/guides/internationalization
- https://next-intl.dev/docs/getting-started/app-router
