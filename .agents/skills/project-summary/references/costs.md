# Estimated cost

An estimate helps the user plan. It is not a promise: the real cost depends on how people use
the product. Say it above the table.

## 1. Scenarios
Show the monthly cost in US dollars for five cases:

| Case | What it means |
|---|---|
| **Local** | Only the people who build it, on their computers |
| **10, 100, 1,000, and 10,000 users** | People who use the product in one month. For a website, monthly visitors |

Data accumulates, so the same number of people costs more after some months. Calculate two
totals: **the first month**, and **month 12** with the same people every month.

## 2. Usage of each person
Use these numbers unless the user gives better ones. They are KinsuLabs's planning
assumptions, not measurements. Show the main ones below the table, and say that the user can
change any of them.

| In one month, for each person | Web application | Website | Accumulates |
|---|---|---|---|
| Pages opened | 100 | 10 | No |
| Requests to the network: page, images, and code | 2,000 | 500 | No |
| Calls to the server | 300 | 10 | No |
| Work of the server in each call | 50 milliseconds | 10 milliseconds | No |
| Data that the application sends | 100 MB | 20 MB | No |
| Files that people download from the storage | 25 MB | None | No |
| Emails | 5 | 0.1 | No |
| Background jobs, if there are any | 10 | None | No |
| Logs | 5 MB | None | Only while the plan keeps them |
| New records in the database | 1 MB | None | **Yes** |
| New files, if people upload them | 20 MB | None | **Yes** |

The first visit to a public page makes about 70 requests, and the browser keeps a part for the
next pages. That is why the number for each page is lower.

Some databases charge only for the hours that they are active. Use these hours in one month:

| 10 users | 100 users | 1,000 and 10,000 users |
|---|---|---|
| 60 | 200 | 730, which is always |

## 3. What the project runs
Count every piece that the project needs, not only the application. Skip the ones that it does
not use, and the ones that the hosting includes:

| Piece | 10 and 100 users | 1,000 users | 10,000 users |
|---|---|---|---|
| Application. If the frontend and the backend are separate, count each one | 1 instance | 1 instance | 2 instances, so one can fail |
| Process for the queues, if it uses BullMQ | 1 | 1 | 2 |
| Database | Smallest production plan | The same | Next size |
| Valkey for the cache, and another one for the queues | Smallest plan for each, without a standby copy | With a standby copy | With a standby copy |
| `staging`, if the project uses it | A second set of the smallest plans | The same | The same |

Use the smallest plan that the provider recommends for production. The only exception is Valkey
with 10 and 100 users: use the smallest plan without a standby copy, say that it stops if that
machine fails, and show how much the copy would add.

Add also what is not in the "Stack" table:

| Cost | When it applies |
|---|---|
| GitHub | The repository is private and needs the branch protections, or the team needs a paid plan. For each person |
| Jira or Linear | The tasks are there, and the team does not fit in the free plan. For each person |
| Domain | Always, except in "Local". Divide the yearly price by twelve |
| Extras of the cloud provider | Load balancer, public addresses, network, images of the containers, and copies of the disks. On Amazon, the load balancer costs money even with few users |

## 4. How to calculate it
1. Take from the "Stack" table every technology that has a provider, and add section 3. Free
   libraries, such as Next.js or Drizzle, cost nothing: name them together in one line.
2. **Open the official pricing page of each provider today.** Never write a price from memory
   or from this file. If the page has a version in text, such as the same address with `.md`,
   it is easier to read. For Amazon, use its public price list, as section 6 says.
3. Choose the plan that the project needs, not only the cheapest one:
   - Some free plans do not allow commercial use. If the product is sold or belongs to a
     business, use the paid plan from the first user.
   - Use the plan that the decisions in `PROJECT.md` need, such as the one that includes the
     backups.
   - Count the seats of the people who will use a service, if it charges for each one. Read
     how the provider counts them, because some also charge for machines. In Infisical, each
     server or automatic process with its own access is one more identity.
   - Use the price of paying month by month, and say if paying for a year costs less.
   - If the price changes with the region, use the one nearest to the users, and name it.
4. Multiply the usage by the number of people. For what accumulates, multiply also by 12 to
   get month 12. Then see how the provider charges the extra:
   - **For each unit:** subtract what the plan includes, or its credit, and multiply the rest.
   - **With a bigger plan:** use the next plan that is enough. Do not invent a price between
     two plans.
   - **Both are possible:** compare them and use the cheaper one.
   - Check also the daily limits, such as emails for each day.
5. Do not count the same thing twice. For example, a Supabase plan already includes its
   accounts, files, and queues. Count the data that the application sends only in its hosting,
   and the downloaded files only in the storage.
6. Round up to whole dollars, and add the total of each column.

If you cannot open a page, or it does not show the price, write "Not checked" and its link.
Leave it out of the total, and write the total as "from $X".

## 5. What to show
One table, with one row for each provider and one column for each case. The rows of the
services show the first month:

| Service | Plan | Local | 10 | 100 | 1,000 | 10,000 |
|---|---|---|---|---|---|---|

The last two rows are **Total, first month** and **Total, month 12**. Below the table, write:
- **The date** of the prices, and a link to each pricing page.
- **What grows first:** which service increases the most, why month 12 costs more, and the
  first limit that the project will reach.
- **Payments, separately.** The provider charges a part of each sale. Add all the fees that
  apply: the sale, the subscription, a card from another country, the change of currency, and
  the payout to the bank. Show one example with a sale of $20, with the lowest and the highest
  total.
- **What is not included:** taxes, the subscriptions of the AI tools, the people who work on
  the project, advertising, and the external license, if there is one.

For "Local", most tools cost nothing, because they run on the computer. Check the ones that
have conditions, such as Docker Desktop for large companies, and add the tools of the team that
are already paid, such as GitHub.

Do not recommend another technology because of its price, unless the user asks how to spend
less. If they ask, say what they would lose with each option.

## 6. Official pricing pages
- Hosting: https://vercel.com/pricing,
  https://docs.digitalocean.com/products/app-platform/details/pricing/, and
  https://vercel.com/docs/pricing
- Data: https://supabase.com/pricing, https://neon.com/docs/introduction/plans,
  https://docs.digitalocean.com/products/databases/valkey/details/pricing/,
  https://upstash.com/pricing/redis, and https://www.sanity.io/pricing
- Services: https://resend.com/pricing, https://infisical.com/pricing,
  https://stripe.com/pricing, and https://polar.sh/docs/merchant-of-record/fees
- Operations: https://betterstack.com/pricing, https://grafana.com/pricing/, and
  https://sentry.io/pricing/
- Team: https://github.com/pricing, https://linear.app/pricing, and
  https://www.atlassian.com/software/jira/pricing
- Others: https://www.cloudflare.com/plans/ and https://www.docker.com/pricing/

For any other technology, look for the pricing page on its official website.

**Amazon.** Its calculator and some of its pages need a browser. Its public price list does
not, and it needs no account. There is one file for each service and region:
`https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/<service>/current/<region>/index.csv`

| Service | Name in the address |
|---|---|
| ECS and Fargate | `AmazonECS` |
| Load balancer | `AWSELB` |
| Public addresses | `AmazonVPC` |
| Images of the containers | `AmazonECR` |
| EC2 | `AmazonEC2` |
| RDS | `AmazonRDS` |
| ElastiCache | `AmazonElastiCache` |
| S3 | `AmazonS3` |
| SES | `AmazonSES` |

Some files are very large. Do not read them complete: filter the lines while they download, and
look for `OnDemand` and the name of the instance. An hourly price is multiplied by 730 to get
one month. Say that the user can confirm the total in https://calculator.aws.
