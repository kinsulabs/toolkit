---
name: docker
description: Rules for using Docker safely every day, including when to use a container and when not, sharing one copy of each service between agents and worktrees, temporary services, project names, networks, memory warnings, and what to do before deleting containers or volumes. Use before running any Docker, Docker Compose, or local Supabase command, writing a Dockerfile or a Compose file, starting a database or another local service, or removing a service from the project.
license: MIT
compatibility: Requires Docker with Docker Compose 2.24.4 or later. Works on Windows, macOS, Linux, and WSL.
metadata:
  author: KinsuLabs
  version: "1.0"
---

# Docker rules

Goal: each project has one shared copy of the services it needs, everything Docker creates can
be traced to its project, and no data is lost by surprise.

This skill is about using Docker. It does not choose or install the stack.

## Order of work
1. Run the quick check.
2. Look at what is already running, and reuse it.
3. Decide if you need Docker, and if the service is permanent or temporary.
4. Before deleting anything, follow section 6.
5. Remove the temporary services you created, and say what is still running.

## Quick check
Run it once per task: `docker info --format "{{.MemTotal}}"` and
`docker compose version --short`. If one fails, read `setup/docker.md`.

## Related skills
| Topic | Skill | If you cannot find it |
|---|---|---|
| Running commands and installing tools | `terminal` | Ask before installing anything |
| Passwords and `.env` files | `secrets` | Never print a secret, and let the user write it |
| Worktrees, branches, and the server of the application | `workflow` | Reuse a server that already shows the same code |
| Which technologies the project uses | `stack`, and the "Stack" table of `PROJECT.md` | Ask the user |

## 1. When to use Docker
| Use Docker | Do not use Docker |
|---|---|
| Services the application needs on the computer, such as a database, Valkey, RustFS, or Mailpit | The application while you program it. Run it directly, for example with Node.js |
| The final application, when its hosting runs containers | Services the project already uses from the cloud |
| Something temporary that will be deleted | Command-line tools, and services the project does not use yet |

- If "Local environment" in `PROJECT.md` says something else, follow it.
- Next.js on Vercel does not need a `Dockerfile` to be published.
- Before you write a `Dockerfile` or prepare Docker for `staging` or `main`, read
  `references/publishing.md`.

## 2. Permanent and temporary services
| | Permanent | Temporary |
|---|---|---|
| For | Services that must always be the same for everyone | Work that needs to reset, break, or change the structure of the data |
| How many | One of each per project, shared by every agent and worktree | One group for each task that needs it |
| Name | `myapp` | `myapp-temp-<task>` |
| Data | Kept | Deleted at the end |
| Deleting | Always needs a yes | The agent that created it deletes it without asking, as "Two exceptions" says |

If you do not know which one you need, use the permanent one. Create a temporary one only when
the task could damage or change the shared data.

### Two exceptions to the `terminal` skill
- **Deleting and migrations:** you can delete a temporary group, or run database migrations in
  it, without asking. Only if you created it in your current task, its name has `-temp-`, and it
  has only test data. In any other case, ask.
- **Stopping what you started:** the permanent services stay on when you finish, because other
  agents can be using them. Say which ones are running.

## 3. One project, one name
Docker Compose adds the project name to its containers, networks, and volumes, and also a
label: `com.docker.compose.project`. That is how you know what belongs to this project.

- Write the name once, at the top of `compose.yaml`. Without it, Docker uses the name of the
  folder, and each worktree looks like a different project.
- Before you choose it, run `docker compose ls --all`. If another project on the computer has
  that name, choose a different one, because Docker would mix them.
- Do not use `container_name`, or `name` inside a volume or a network. A fixed name does not
  change with the project, so a temporary copy would use, and delete, the permanent data.
- Do not set `COMPOSE_PROJECT_NAME` in `.env`. It would replace the name.
- Never use `--remove-orphans` with the permanent services. Compose suggests it when your
  `compose.yaml` does not have a service that another branch added, and it would delete that
  service for everyone.
- Create everything with Compose, so that nothing is left without a label. Use `docker run`
  only with `--rm`, for something that finishes by itself.

```yaml
name: myapp

services:
  postgres:
    image: postgres:18-alpine
    environment:
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?Set it in .env}
    ports:
      - "127.0.0.1:5432:5432"
    volumes:
      - postgres-data:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 3s
      retries: 10

volumes:
  postgres-data:
```

This is an example of the format, also for the version. Use only the services in `PROJECT.md`,
and check the image, the version, and the data folder on the official page of each one.

- **Ports:** always start with `127.0.0.1:`. Without it, other devices on the network can
  reach the service.
- **Network:** Compose creates one for the project. Inside it, containers find each other by
  service name, such as `postgres:5432`. Programs outside Docker use `localhost`.
- **Data:** keep it in a named volume. Data outside a volume is lost with the container. Do not
  keep it in a folder of the project or in an `external` volume, because a temporary group would
  use the same data.
- **Ready, not only started:** give each service a `healthcheck`. If a container depends on
  another, use `depends_on` with `condition: service_healthy`.
- **Versions:** write a fixed version, never `latest`. For a database, use the same major version
  as in production. If there is no production yet, choose it as `setup/stack.md` says, and check
  that the hosting in `PROJECT.md` supports it. A new major version may not read the old data, so
  changing it needs a yes and a backup.
- **Images:** starting what is already in the `compose.yaml` of the main folder does not need a
  yes, even if Docker downloads it. A new image does. Use the one that the official page of the
  technology names, because an image runs code on the computer.
- **Secrets:** the ones of these services go only in `.env`, as the `secrets` skill says.
  `docker compose config` and `docker inspect` can print their values, so do not run them
  without a filter, such as `docker compose config --quiet`.

## 4. Starting services
1. See what is running, in this project and in the computer:
   `docker compose ps --all` and `docker compose ls`.
2. If the service is already running, use it. Do not start another one, even if you are in a
   different worktree.
3. If it is not, check the memory with section 5. Then start only what you need:
   `docker compose up -d --wait --no-recreate <service>`

**From a worktree,** use the file of the main folder, which is the first line of
`git worktree list`:
`docker compose -f "<main folder>/compose.yaml" up -d --wait --no-recreate <service>`

- If your branch adds a service that the main folder does not have yet, start it in a temporary
  group. It becomes permanent when the change is merged and the main folder has it.
- If the `compose.yaml` of the worktree is different, `up` without `--no-recreate` replaces the
  shared container for everyone. Test that change in a temporary group.
- `docker compose down`, `stop`, and `restart` affect every agent and worktree, even when you
  run them from a worktree. Ask first, and never use them only because your task finished.
- To apply an approved change to a permanent service, run `docker compose up -d --wait <service>`
  in the main folder.

If a port is taken, find who uses it with `docker ps`. Do not stop it. If it belongs to this
project, reuse it. If not, propose another port.

### Temporary services
1. Create `compose.temp.yaml` if it does not exist, and add the services you need. It gives each
   one a free port, so it does not clash with the permanent one:
   ```yaml
   services:
     postgres:
       environment:
         POSTGRES_PASSWORD: temporary
       ports: !override
         - "127.0.0.1::5432"
   ```
2. Start it, with the task in the name:
   `docker compose -p myapp-temp-payments -f compose.yaml -f compose.temp.yaml up -d --wait postgres`
3. Ask for its port: `docker compose -p myapp-temp-payments port postgres 5432`. Set the new
   address only in the command that starts your program, never in the shared `.env`. Its password
   is `temporary`. It is not a secret, because it only opens test data on this computer, so you
   can write it in that command. Never use it in a permanent service.
4. When the task finishes or fails, delete it with its data. Check that the name has `-temp-`:
   `docker compose -p myapp-temp-payments down --volumes`

- Start only the services the task needs, and never put real user data in them.
- Compose also reads the variables of `compose.yaml`, so `POSTGRES_PASSWORD` must be filled in
  `.env`, even if the temporary group does not use it. If the command says that it is missing,
  follow the `secrets` skill.
- Delete without asking only the ones you created for your current task. If you find another
  one, it can belong to an agent that is still working. Show it to the user and ask.

## 5. Memory and duplicates
Check before you start a service, and when the computer is slow:
1. Total memory of Docker, in bytes: `docker info --format "{{.MemTotal}}"`
2. Memory in use: `docker stats --no-stream --format "{{.Name}}: {{.MemUsage}}"`. Add the first
   number of every container, including the ones from other projects.

Tell the user, before you start anything else, when:
- The sum is more than 80% of the total, or the new service would take it there.
- The same service of this project is running twice, and it is not a temporary one in use.

Show a short table with the name, the project, the memory, and what you recommend to stop. The
user decides. Stopping keeps the data. Do not warn only because there are many containers.

## 6. Deleting
| Action | What happens to the data | Needs a yes |
|---|---|---|
| Stop, or delete a container whose data is in a volume | It stays in the volume | Yes, because others may be using it |
| `docker compose down` | It stays in the volumes | Yes, for the same reason |
| Delete a volume, or `docker compose down --volumes` | It is lost forever | Yes, and it must name what is lost |
| Delete your own temporary group | Only the temporary data is lost | No |

### Before you delete
1. **Check that it belongs to this project.** It must appear in one of these lists:
   - `docker ps --all --filter "label=com.docker.compose.project=myapp"`
   - `docker volume ls --filter "label=com.docker.compose.project=myapp"`

   If it does not appear, or you have doubts, do not touch it.
2. **See what uses the volume:** `docker ps --all --filter "volume=<volume>"`
3. **See what it has:** which service used it and its size, with `docker system df -v`. For a
   database, also look at its tables if it is running. Do not show private data.
4. **Ask,** with the exact command and what is lost. Offer a backup if the data cannot be
   created again.
5. **Delete by name,** only what the user approved.

<example>
I will delete the local database of `myapp` (volume `myapp_postgres-data`, 41 MB, 12 tables).
This cannot be undone. The published database does not change.
- Command: `docker volume rm myapp_postgres-data`
Do you want me to delete it?
</example>

Never do this:
- Run general cleanups: `docker system prune`, `docker volume prune`, or any other `prune`. They
  also delete things from other projects. If the disk is full, show `docker system df` and
  propose what to delete by name.
- Delete a volume to fix an error, such as a database that does not start. Read its logs first
  with `docker compose logs --tail 100 <service>`.
- Delete a volume from `staging` or `main` without a backup that was restored successfully in
  another place. If you cannot tell which environment it is, assume it is production.

### When the project stops using a service
1. Find what uses it: the code, the dependencies, the variables in `.env.example`,
   `depends_on`, and `PROJECT.md`. If something still needs it, tell the user and stop.
2. Note its volumes: `docker inspect --format "{{range .Mounts}}{{.Name}} {{end}}" <container>`
3. With the user's yes, remove the container: `docker compose rm --stop --force <service>`
4. Take the service and its volume out of the Compose files. Do it after step 3, because
   Compose cannot remove a service that is not in its file.
5. Compose does not delete the volume. Inspect it, show what it has, and recommend deleting it
   if no other service uses it. Wait for a separate yes.
6. If "Stack" in `PROJECT.md` still names the service, tell the user to say "update stack".

## 7. Supabase on the computer
Supabase CLI starts its own containers in Docker. Do not copy them to `compose.yaml`, and do not
manage them with `docker` commands.

- Use the same project name in `project_id`, in `supabase/config.toml`.
- Its containers have another label: `com.supabase.cli.project`. Look for that one too when you
  list what belongs to the project. Count them as one group in the memory warning.
- Run `supabase status` first, and `supabase start` only if it is not running. The worktrees of
  the project share it, so `supabase stop` stops it for everyone. Ask first.
- `supabase stop` keeps the data. `supabase stop --no-backup` and `supabase db reset` delete it,
  so follow section 6.
- Never use `supabase stop --all`. It stops the other projects of the computer.
- For a temporary database, follow the current Supabase guide for several local projects, and ask
  before turning on an experimental option.

## After finishing
Tell the user what is running, what you created or deleted, and what is waiting for their yes.

Official pages:
- https://docs.docker.com/compose/how-tos/project-name/
- https://docs.docker.com/reference/compose-file/
- https://docs.docker.com/reference/cli/docker/compose/down/
- https://docs.docker.com/engine/manage-resources/pruning/
- https://supabase.com/docs/guides/local-development
