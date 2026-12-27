# Block 5: Services

## 1. Email: messages the product sends, such as "reset your password"
Skip it if the product sends no email. Sign-in usually needs it.

| Level | Development | Production | Why |
|---|---|---|---|
| Beginner, intermediate | Mailpit | Resend | Mailpit catches the test emails so they reach nobody. Resend is quick to set up |
| Advanced | Mailpit | Amazon SES | It fits large volumes, with more configuration |

- If they use Supabase on their computer, Mailpit is already included.
- Amazon SES starts in a test mode that only sends to verified addresses. AWS must approve
  the account before it can write to real users.
- Other options: another one.

## 2. Payments: how the product charges
Read "How people get access" in `PROJECT.md`. Ask only if they sell a subscription or one
payment. If not, save "Not used" with that reason.

Read in "Countries" of `PROJECT.md` where the business is registered. Ask it only if it is missing. Check it on
the official pages:

| Case | Recommend | Why |
|---|---|---|
| Stripe is fully available in that country | Stripe | It is the most complete option, and it has a plugin for Better Auth |
| Stripe is not available, or only as a preview, and Polar pays there | Polar | It sells for them, takes care of the sales taxes, and also has a plugin for Better Auth |
| Neither of them | The option that works in that country | Look for it, and show its official page |

- Polar is for digital products, such as software. For physical products or services, look for
  another one.
- Both charge a fee for each sale. Say it, with the number from the official page.
- Before the user chooses, read the table of `references/providers.md` in the `payments` skill, and say in simple words what
  that option lacks, such as subscriptions, retries, or the exact amount before moving up.
- The payments page belongs to the provider, so the product never keeps card numbers. The
  server confirms each payment before it gives access.
- If the license comes from another system, that system charges. Save "Not used" with that
  reason.
- Other options: another one.

## 3. Scheduled and background jobs
Explain the two kinds, and ask if they need one, both, or none for now:
- **Scheduled:** something that runs at a certain time, such as a daily summary.
- **Queue:** heavy work that continues after the answer to the user, such as processing a
  video. It also retries what failed.

| Case | Recommend | Why |
|---|---|---|
| Beginner or intermediate, scheduled, on Vercel | Vercel Cron Jobs | They are in the same project, without another service |
| Beginner or intermediate, queue, with Supabase | Supabase Queues | The queue lives in the database they already have |
| Advanced, both kinds | BullMQ with Valkey | Queues, retries, and schedules in TypeScript |
| Scheduled, on App Platform, without BullMQ | App Platform scheduled jobs | They are included in the hosting |

- Vercel Cron Jobs is not a queue. On the free plan, each job runs once a day at most.
  Vercel now calls it a legacy feature and is moving it to Vercel Schedules, still in beta.
  Check its state before the user chooses, and say which one you recommend today.
- BullMQ needs a process that is always running, so it does not fit in Vercel alone. It also
  needs Valkey or Redis. If they chose neither, say that this choice adds it.
- BullMQ can also keep its queues in PostgreSQL. It avoids another service, but its own
  documentation says that Redis is the most tested option. Offer it to someone who prefers
  fewer services.
- For any other case, look for the option included in their hosting, and check it on its
  official page.
- Other options: another one.

## 4. Secrets: where passwords and keys are kept
| Level | Recommend | Why |
|---|---|---|
| Beginner | A local `.env` file, and the variables panel of the hosting in production | Nothing new to learn. The file never goes to GitHub |
| Intermediate, advanced | Infisical | One place for the whole team and every environment, and it is open source |

Show Infisical to beginners too, as the next step when more people join. Other options:
Doppler, or another one.

Official pages:
- https://github.com/axllent/mailpit
- https://resend.com/docs
- https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html
- https://stripe.com/global and https://better-auth.com/docs/plugins/stripe
- https://polar.sh/docs/merchant-of-record/supported-countries and
  https://better-auth.com/docs/plugins/polar
- https://vercel.com/docs/schedules
- https://supabase.com/docs/guides/queues
- https://docs.bullmq.io/guide/going-to-production and https://docs.bullmq.io/guide/postgresql
- https://docs.digitalocean.com/products/app-platform/how-to/manage-jobs
- https://infisical.com/docs and https://docs.doppler.com
