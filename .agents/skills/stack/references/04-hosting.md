# Block 4: Environments and hosting

Ask questions 1 and 2 first, because the others depend on them.

## 1. Local environment: how the project runs on your computer
| Level | Recommend | Why |
|---|---|---|
| All | Docker | Everyone gets the same database and services with the same versions |

Only the services run in Docker. The application runs directly, for example with Node.js. Save
it as "Docker for the services, Node.js for the application".

Tell a beginner that Supabase also uses Docker to run on the computer. Other options:
install each service directly, or use only services in the cloud.

## 2. App hosting: where the application is published
| Case | Recommend | Why |
|---|---|---|
| Beginner or intermediate, with everything in Next.js | Vercel | It publishes from GitHub and there are no servers to maintain |
| Advanced, or a separate backend such as NestJS | DigitalOcean App Platform | It runs Docker containers, background processes, and scheduled jobs without servers to maintain |
| The team already works with AWS | Amazon ECS Express Mode | It runs a container with its web address, certificate, and scaling inside AWS |
| Advanced, and wants full control | Their own server with Docker, such as Amazon EC2 | They control everything, and also maintain and protect everything |

- Vercel's free plan is only for personal or non-commercial use. Always tell the user, and say
  that a product of a business or one that is sold needs the Pro plan.
- If the frontend and the backend are separate, ask if both go to the same place. Recommend
  the same one. Save both if they are different.
- If the user asks for AWS App Runner, tell them that it no longer accepts new customers and
  that AWS recommends Amazon ECS Express Mode.
- Other options: another one.

## 3. Database hosting: where the real data lives
Skip it if there is no database. If they chose Supabase as the database, do not ask: it is
Supabase. For an advanced user, ask if they expect few or many users at first, unless
they already said it.

| Case | Recommend | Why |
|---|---|---|
| Beginner, intermediate | Supabase | It is PostgreSQL with a visual panel and backups in the paid plan |
| Advanced, few users | Neon | It pauses when nobody uses it, so a small product costs less |
| Advanced, many users | Amazon RDS | It is made for constant use and gives more control |

Read "Countries" in `PROJECT.md`, and propose the region of the provider that is closest to the
users. Save it with the hosting, such as "Neon, region of São Paulo". If the data is sensitive, tell the
user that a law can limit the country, and that the `compliance` skill will check it.

These three are for PostgreSQL. For another database, ask for a managed service that
supports it. Other options: another one.

## 4. Cache and queue hosting: where Valkey lives in production
Skip it if they use neither a cache nor a queue that needs one.

| App hosting | Recommend | Why |
|---|---|---|
| App Platform | DigitalOcean Managed Valkey | It is in the same place as the application, and they maintain it |
| Amazon ECS or EC2 | Amazon ElastiCache for Valkey | The same, inside AWS |
| Another server of their own | Valkey in Docker, on that server | No other provider, but they maintain it |
| Vercel | A managed one from its Marketplace, such as Upstash | Vercel does not run it by itself |

The cache and the queue use two separate instances. The cache can delete data when it is full,
and the queue never can. Other options: another one.

## 5. Reverse proxy and SSL: the secure `https` connection
Do not ask unless they have their own server. Tell them the result:

| App hosting | Result to save |
|---|---|
| Vercel, App Platform, or ECS Express Mode | "Included in the hosting". They do not need to worry about it |
| Their own server | Recommend Traefik, because it gets and renews the certificates. Other options: another one |

## 6. Domain protection: the first layer before the application
| App hosting | Recommend | Why |
|---|---|---|
| App Platform, ECS Express Mode, or their own server | Cloudflare, with its proxy on | It filters attacks before they reach the application |
| Vercel | Cloudflare only for the domain ("DNS only"), with Vercel's own firewall | Vercel advises against another proxy in front, because it adds a step and hides the visitors from its firewall |

Other options: another one, or none for now.

Official pages:
- https://vercel.com/docs/plans/hobby and https://vercel.com/legal/terms
- https://vercel.com/kb/guide/cloudflare-with-vercel
- https://docs.digitalocean.com/products/app-platform/
- https://docs.aws.amazon.com/apprunner/latest/dg/apprunner-availability-change.html
- https://docs.aws.amazon.com/AmazonECS/latest/developerguide/express-service-overview.html
- https://neon.com/docs/introduction/plans
- https://docs.digitalocean.com/products/databases/valkey/
- https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html
- https://doc.traefik.io/traefik/
