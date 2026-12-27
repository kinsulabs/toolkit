# Block 7: Review

## 1. Check that the answers work together
For a website, skip this section. For a web application, look for these problems in the
"Product" and "Stack" tables. If you find one, explain it in one sentence,
propose a fix, and let the user decide.

| If the table has | Check that | If not, propose |
|---|---|---|
| Supabase Auth or Supabase Storage | There is a Supabase project | Better Auth, or storage with the S3 API |
| Vercel Cron Jobs | The app is on Vercel | The scheduled jobs of the chosen hosting, or BullMQ |
| Several companies, or roles | There is a database for the application, because the companies, the members, and the roles live there | Add the database |
| Roles, a subscription, one payment, or internal use | There is authentication | Better Auth, or Supabase Auth |
| An external license | It is checked on the server, and "How people get access" says what happens if the API fails | Ask only what is missing |
| Stripe or Polar | It is available in the country of the business | The other one, or a local option |
| Drizzle with Supabase | The user knows that the server must check the permissions | Turn off Supabase's Data API |
| BullMQ | There is Valkey or Redis, or it uses PostgreSQL. There is also a place for a process that is always running | A worker in App Platform, a separate ECS service, or their own server |
| BullMQ and a cache, both in Valkey | They will use two separate instances. The queue must never delete data, and a cache must | Write "separate from the cache" next to BullMQ |
| Grafana, Prometheus, and Loki | There is a server with a permanent disk | Grafana Cloud or Better Stack |
| Traefik, Restic, or Data Lifecycle Manager | They have their own server. Data Lifecycle Manager also needs Amazon EC2 | "Included in the hosting", or the backups of the managed service |
| Cloudflare with its proxy on | The app is not on Vercel | Cloudflare as "DNS only" |

## 2. Show the complete stack
1. Show both tables in the user's language, and mark what costs money. Do not calculate the
   total here: the `project-summary` skill does it.
2. Ask: "Is this correct, or do you want to change something?"
3. If they change an answer, review the ones that depend on it before you save it.

## 3. Close
1. Read both tables again. Nothing should say `[TO FILL]`, unless the user left it pending.
2. When they confirm, change the "Status" line in `PROJECT.md` to:
   `Chosen on <date>. Nothing is installed or configured yet.` If something is pending, add
   which parts. If the project already uses some of them, say which.
3. Mark part 2 in `ONBOARDING.md`: change `[ ]` to `[x]`. Do it last, so an interrupted
   interview continues next time.
4. Tell the user that the stack is saved, that nothing was installed, that you will not ask
   again, and that they can say "update stack" to change something. Their team needs a commit
   with `PROJECT.md` and `ONBOARDING.md` to receive it.
5. Stop here. Do not offer to install, and do not create accounts, files, or folders.
6. If the onboarding is not finished, go back to `ONBOARDING.md` and continue with the next
   part.
