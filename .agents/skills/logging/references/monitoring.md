# Monitoring: knowing it before the users do

It is in this skill, and not in another one, because it reads the same logs and uses the same trace ID.

## When
Propose it before the first publication for real users, and only then. Without it, the logs of a hosting can disappear very soon:
in December 2026, Vercel keeps them for 1 hour in the free plan, and 1 day in Pro. A number that a person sends the next day would
find nothing. Say this to the user, and let them decide.

## Connect the service
1. Use "Logs and monitoring" and "Frontend error tracking" of `PROJECT.md`. If they are empty, ask with `stack`.
2. Follow the official guide of that service for this hosting. The application writes to the standard output, and the hosting or an
   agent of the service sends it. Do not add their logger to the code: changing the service would mean changing everything.
3. The user creates the account and the key, as `secrets` says. Tell them the cost and the days that it keeps the logs.
4. Set the number of days, who can enter, and the region. It is a provider with data of people: write it in `docs/COMPLIANCE.md`.
5. One project for each environment, or a filter by `environment`. A failure of development must not wake anyone.

| Service | What to know |
|---|---|
| Better Stack | Its integration with Vercel needs Vercel Pro. Without it, follow its guide for the technology |
| Sentry | For the errors of the browser. Upload the source maps only there, as `security` says. Check which personal data it collects by itself, and turn it off |
| Loki and Grafana | With Grafana Alloy, on their own server. Limit the disk |

## The first alerts
Few, and each one with something to do. An alert that is ignored teaches people to ignore all of them.

| Alert | Starting value | Why |
|---|---|---|
| The product does not answer | 2 failed checks in a row, from outside | It is what the users feel |
| Many requests fail | More than 2% of answers with 500 in 5 minutes, with at least 50 requests | One isolated failure does not wake anyone |
| A new error | The first time it appears | It usually comes with a new version |
| It is slow | Twice its normal time, during 10 minutes, for 1 in 20 requests | It is seen before it stops |
| A scheduled job did not run | It did not say "I finished" at its hour | Nobody notices what does not happen |
| Payments or emails fail | 3 in a row | It costs money or customers |
| No logs arrive | 15 minutes, only if there is constant traffic | The silence can be a failure |

- **The numbers are starting values of KinsuLabs,** not a standard. Review them with the user after two weeks.
- Alert about what the person feels, not about each cause. A high processor is not an alert if everything answers well.
- Ask the user who receives them and where. **Urgent** goes to the phone, and the rest, to a channel or an email.
- Each alert says what fails, since when, and the link to its logs. Never private data.
- Cause one on purpose, with the yes of the user, to see that it arrives.

## The four signals
To look at the state on one screen: **how long it takes** (`duration_ms`, apart for the ones that fail), **how much it is used** (requests),
**how much fails** (`status` and `outcome`), and **how full it is** (database connections, memory, disk). Look at the slowest 1 in 20, not only
the average, because the average hides them.

## The page for the check
An address such as `/api/health` that answers 200 without data, versions, or a session. If it checks the database, limit how often,
because anyone can call it. Exclude it from the logs when it works.

## Check
1. Cause a failure in staging, copy the number from the screen, and find it in the service in less than one minute.
2. Search its `trace_id`: all the logs of the request appear, from all the applications.
3. Search for an invented email that you used in that test: it must find nothing.
4. Write in the README of the project where the logs are, and how to search a number.

Official pages:
- https://betterstack.com/docs/logs/vercel/
- https://vercel.com/docs/logs/runtime
- https://sre.google/sre-book/monitoring-distributed-systems/
