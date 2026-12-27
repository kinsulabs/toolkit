# Website

A website presents information: a company page, a portfolio, a blog, or a landing page. Next.js
with Vercel is enough, also for a professional one. Do not ask about the experience level, the
access, the companies, or the roles.

If the user describes accounts, payments, or records that people create, it is a web
application. Say it, and if they agree, change "Type" in `PROJECT.md` and follow
`references/01-profile.md`.

## 1. Ask only this, in one message
1. **Languages.** Read "Product text" in the "Language" table of `PROJECT.md`. If it lists
   several, tell the user that the site will use next-intl. If it lists one, ask if they will
   need more. If they do, ask which ones, and update that row when you save the rest.
2. **Content.** "Will someone who does not program change texts, articles, or images often?"
   If the answer is yes, recommend Sanity, and read its notes in section 7 of
   `references/03-data.md`.
3. **Messages.** "Will it have a contact form, or send emails?" If the answer is yes, recommend
   Resend.
4. **Domain.** "Do you have a domain, and where is it?" Recommend Cloudflare only for the
   domain ("DNS only"), because Vercel already has its own firewall.
5. **Visitors.** "In which countries are the people you want to reach, and where is the business
   registered? Is it for minors, or for an industry such as health or finance?" A form or analytics
   collects data of people, and the `compliance` skill needs the answer.

Before they accept, say that Vercel's free plan is only for personal or non-commercial use, so
the website of a business needs the Pro plan.

## 2. Propose this, and save it when they accept
Show the complete table first, as section 2 of `references/07-review.md` says. Save it in
`PROJECT.md` only when the user accepts it. If the conversation ends before that, the next one
asks the questions of section 1 again.

In "Product": "How people get access" is "Public website", and the companies and the roles are
"Not used". Save the visitors in "Countries", "Minors", and "Regulated industry". "Sensitive data"
is "No", unless the form asks for it.

| Part | Technology |
|---|---|
| Experience level | "Not asked, because it is a website" |
| Frontend | Next.js |
| UI library | shadcn/ui |
| Backend | "Not used". With a form: "Next.js, only for the form" |
| Internationalization | next-intl, or "Not used" |
| CMS | Sanity, or "Not used" |
| Local environment | "Node.js, without Docker" |
| App hosting | Vercel |
| Reverse proxy and SSL | "Included in the hosting" |
| Domain protection | Cloudflare as "DNS only", with Vercel's own firewall |
| Email | Resend, or "Not used" |
| Secrets | A local `.env` file, and the variables panel of Vercel |
| Logs and monitoring | "Included in Vercel" |
| Frontend error tracking | "Same as logs and monitoring" |
| Tests | "Not used for now". Playwright can be added if the site grows |
| Backups | "The code is in Git". With Sanity, also a regular export of the content |
| All the others | "Not used, because it is a website" |

The user can change any of them. When it is saved, close the interview with section 3 of
`references/07-review.md`.

Official pages:
- https://nextjs.org/docs
- https://vercel.com/docs/plans/hobby and https://vercel.com/legal/terms
- https://vercel.com/kb/guide/cloudflare-with-vercel
- https://resend.com/docs
