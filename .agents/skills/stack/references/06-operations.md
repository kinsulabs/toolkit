# Block 6: Operations

## 1. Logs and monitoring: knowing what happens and what fails
| Level | Recommend | Why |
|---|---|---|
| Beginner, intermediate | Better Stack | Logs, errors, and alerts in one service, without servers to maintain |
| Advanced, without their own server | Better Stack | The same reasons. Grafana Cloud is another good option |
| Advanced, with their own server | Grafana, Prometheus, and Loki | Open source and with full control: Prometheus keeps the metrics, Loki the logs, and Grafana shows both |

- Grafana, Prometheus, and Loki need a server with a permanent disk. Vercel and App Platform
  do not have one. If the user wants them anyway, tell them that they need a small server for
  this, or Grafana Cloud.
- To send the logs to Loki, use Grafana Alloy. Promtail ended in March 2026.
- This choice is only the service that receives the logs. `logging` says what the application writes, and when to connect it.
- Other options: another one.

## 2. Frontend error tracking
Ask only if the frontend and the backend use different technologies, such as Next.js and
NestJS. If not, save "Same as logs and monitoring".

| Level | Recommend | Why |
|---|---|---|
| All | Sentry | It shows the error in the user's browser, with the line of code and the steps before it |

Other options: the same tool as the backend, or another one.

## 3. Tests: checking that a change does not break something
| Level | Recommend | Why |
|---|---|---|
| All | Vitest for the code, and Playwright for the main paths in the browser | Next.js documents both, and NestJS already creates its projects with Vitest |

- Tell a beginner that the AI writes the tests together with each feature, so there is nothing to prepare before. `tests` says
  which ones, and when they run.
- If there are roles or several companies, include a test that one person cannot see the data
  of another.
- Other options: another one, or none for now.

## 4. Backups
Do not ask for a tool first. Show the plan that matches the earlier answers, and ask if they
accept it. Join the rows that apply:

| What they have | Recommend | Tell the user |
|---|---|---|
| Database in Supabase | Supabase Pro | Daily copies, kept for 7 days. The free plan has no automatic copies. Going back to an exact minute is a paid extra |
| Database in Neon | The restore included in Neon | It goes back to an exact moment: up to 6 hours in the free plan, 7 days in Launch, and 30 days in Scale |
| Database in Amazon RDS | Its automatic backups | Between 1 and 35 days. The number of days must be chosen, because the default can be only one |
| Files in Supabase Storage | A separate copy | The database backups do not include the files |
| Files in Amazon S3 | S3 versioning | It recovers files that were changed or deleted |
| Content in Sanity | A regular export of the content | Automatic backups are only in the Enterprise plan |
| Their own server with Docker volumes | Restic, with copies to Amazon S3 | The copies are encrypted. A database inside a volume needs its own export first |
| Their own server in Amazon EC2 | Also Amazon Data Lifecycle Manager | It makes automatic copies of the server's disks |

- Vercel Pro does not back up the database, because Vercel no longer has its own. The copy
  always depends on the place where the database lives.
- With data of people, no copy is kept for more than 35 days, unless a law asks for it, so the
  deleted data also disappears from the copies. `compliance` explains it.
- If they reject the plan, save "None for now" and say what they could lose.

Official pages:
- https://betterstack.com/docs
- https://grafana.com/docs/loki/latest/send-data/promtail/
- https://docs.sentry.io/platforms/
- https://nextjs.org/docs/app/guides/testing and https://docs.nestjs.com/fundamentals/testing
- https://supabase.com/docs/guides/platform/backups
- https://neon.com/docs/introduction/plans
- https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.BackupRetention.html
- https://docs.aws.amazon.com/ebs/latest/userguide/snapshot-lifecycle.html
- https://restic.readthedocs.io/en/stable/040_backup.html
- https://vercel.com/docs/postgres
- https://www.sanity.io/pricing
