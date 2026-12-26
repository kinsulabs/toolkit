# Docker for staging and main

Read this before you write a `Dockerfile` or prepare Docker for a published environment. In this
project, `main` is production. Publishing always needs a yes, as the `workflow` skill says.

## Which files the project needs
| File | When |
|---|---|
| `compose.yaml` | Services on the computer |
| `compose.temp.yaml` | The first time a task needs a temporary service |
| `Dockerfile` and `.dockerignore` | The hosting runs containers: App Platform, ECS Express Mode, or an own server |
| `compose.production.yaml` | Only with an own server. It is complete and used alone |
| `compose.proxy.yaml` | Only when `staging` and `main` share an own server |

Next.js on Vercel needs none of them to be published.

There is one `Dockerfile` for every environment. Do not create one for `staging` and another for
`main`, because you would test something different from what you publish. What changes between
environments is the value of the variables.

## The Dockerfile
- Use several stages, so that the final image has only what the application needs to run.
- Start from a small official image with a fixed version, never `latest`. For more security, fix
  its digest too, and update it often.
- Use a user without administrator rights (`USER`).
- Run one application in each container. The website, the API, and the background process can
  share the image and start with a different command.
- Never put secrets in the image, in `ARG`, or in `ENV`, because anyone with the image can read
  them. If the build needs one, use a build secret (`RUN --mount=type=secret`).
- Exclude at least `.git`, `.env`, `.env.*`, `node_modules`, and the build output in
  `.dockerignore`.
- Follow the official guide of the framework, and build the image on the computer before you
  propose publishing it.
- App Platform only runs images for `linux/amd64`. On a Mac with an Apple chip, build with
  `--platform linux/amd64`.

## The same image in staging and main
When the project has `staging` and the hosting runs images, build once:
1. Build the image when the change enters `staging`, and name it with its commit.
2. Test that image in `staging`.
3. Publish the same image in `main`, by its digest, without building it again.

- If the hosting builds from the branch by itself, it creates one image for each environment.
  Tell the user, and let them choose between that and publishing the tested image.
- In Next.js, a variable that starts with `NEXT_PUBLIC_` is fixed when the image is built. If its
  value changes between environments, read it on the server when the application runs.

## An own server
Start it only with its own file:
`docker compose -f compose.production.yaml up -d --wait`

Docker's guide joins this file with `compose.yaml`. Here it is separate, because joining them
would also start in production the services that are only for development, such as Mailpit or a
local database.

In `compose.production.yaml`:
- **Services:** only the ones that production runs on this server, as `PROJECT.md` says. A
  database in Neon or Amazon RDS does not go here.
- **Name:** `myapp-production`, at the top. Never the same as in `compose.yaml`, because running
  this file on the computer would replace the local services and use their data. On the server,
  look for this name, or `myapp-staging`, when you check what belongs to the project.
- **Ports:** only the reverse proxy, such as Traefik, opens ports 80 and 443. The others have no
  `ports`. A firewall such as `ufw` does not block the ports that Docker opens.
- **Networks:** one for the proxy and the application, and another for the application and its
  data. The proxy cannot reach the database. The application is in both, so with Traefik write
  the real name of the proxy's network in its label `traefik.docker.network`. Without it, Traefik
  can choose the wrong one.
- **Restart:** `restart: unless-stopped`.
- **Memory:** a limit for each service, because Docker does not set one.
- **Logs:** the `local` driver, which deletes old logs. The default one can fill the disk.
- **Docker socket:** never give `/var/run/docker.sock` to a container that receives internet
  traffic. It gives control of the server. If the proxy needs it, put a filter in between.
- **`staging` on the same server:** start the same file with another project name, such as
  `-p myapp-staging`, and its own variables. It never shares volumes with `main`.
  Only one proxy can open ports 80 and 443, so take it out of `compose.production.yaml` and put
  it in `compose.proxy.yaml`, with its own project name, such as `myapp-proxy`:
  - That file creates one network for each environment, with a fixed `name`:
    `myapp-proxy-main` and `myapp-proxy-staging`. The proxy joins both. Start it first.
  - In `compose.production.yaml`, the network of the proxy is `external: true`, and its `name`
    comes from a variable, such as `${PROXY_NETWORK}`. Each environment joins only its own.
  - With Traefik, the names of the routers, services, and middlewares in the labels also change
    with the environment, such as `app-${ENVIRONMENT}`. If both use the same router name with
    different addresses, Traefik ignores the two and neither works. If both use the same service
    name, Traefik mixes them, and some visitors of `main` see `staging`.
    Write the labels as a list (`- name=value`), because Compose does not replace variables in
    the names of the other format.
  - These networks are the only exception to the rule about `name` in the `docker` skill. They
    have no data.
- **Backups:** a volume is not a backup. Export the database, keep the copy in another place, and
  test that it can be restored.

Official pages:
- https://docs.docker.com/build/building/best-practices/
- https://docs.docker.com/compose/production/
- https://docs.docker.com/engine/network/packet-filtering-firewalls/
- https://docs.docker.com/engine/logging/configure/
- https://nextjs.org/docs/app/guides/self-hosting
- https://docs.digitalocean.com/products/app-platform/how-to/deploy-from-container-images/
- https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html
