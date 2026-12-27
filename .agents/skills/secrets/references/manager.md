# Projects with a secrets manager

Read this when "Secrets" in `PROJECT.md` names Infisical, Doppler, or another manager. Where each
secret goes is in section 3 of the `secrets` skill.

## Preparing it
Do it only when the user asks for the manager, or when a task needs a key of an external service.
Never during the installation of the base: its only secret can be the password of a local service,
and that one goes in `.env`.

The names of the commands change between versions. Check them with `--help` before you use them.

| Step | Infisical | Doppler |
|---|---|---|
| 1. Check the CLI | `infisical --version` | `doppler --version` |
| 2. The user signs in, in their own terminal | `infisical login` | `doppler login` |
| 3. Connect the folder to the project | `infisical init`, also in the user's terminal, because it asks questions | `doppler setup`, the same |

- If the CLI is missing, the `stack-install` skill installs it. If you cannot find that skill,
  propose installing it as the `terminal` skill says.
- If there is no account or project yet, the user creates them on the page of the service. Say
  which plan you assume, and that some limits depend on it.
- `.infisical.yaml`, or `.infisical.json` in older projects, has no secrets and goes in Git.
- Use one environment of the manager for each one of the project: one for the computer, one for
  `staging` if there is one, and one for `main`. You only work with the one of the computer.
- Never ask for a token of the manager. If an automatic process needs one, it goes in the
  secrets of that service, such as GitHub Actions, and the user writes it there.

## Asking the user for a value
Write the variable in `.env.example` with `Value: secret in manager`. Then use the format of
section 5 of the skill, but with the place in the manager instead of the line:

<example>
I need 1 value to continue. Write it yourself in Infisical, not in this chat.

| Project | Environment | Folder | Name | Where to get it |
|---|---|---|---|---|
| myapp | Development (`dev`) | `/` | `STRIPE_SECRET_KEY` | https://dashboard.stripe.com/test/apikeys |

1. Open https://app.infisical.com and enter that project and environment.
2. Add a secret with that exact name, paste the value, and save it.
3. Write "ready" here. I will check that it arrives without seeing it.
</example>

- Recommend the page of the manager. The user can also use the terminal, but never with the value
  inside the command. In Doppler, `doppler secrets set <NAME>` asks for it.
- Never run `infisical secrets-manager secrets create NAME=value`, or the same in another manager.

## Checking and using it
| What | Infisical | Doppler |
|---|---|---|
| Check that a variable arrives | `infisical secrets-manager run --env=dev -- node .agents/skills/secrets/scripts/env-file/env-file.mjs present <NAME>` | `doppler run -- node .agents/skills/secrets/scripts/env-file/env-file.mjs present <NAME>` |
| Start the application | `infisical secrets-manager run --env=dev -- <command>` | `doppler run -- <command>` |

- Older versions of Infisical use `infisical run`.
- Never run what prints or saves the values: `get` and `export` in Infisical, `get`, `download`,
  and `doppler secrets` without `--only-names` in Doppler, or `printenv` after `run --`.
- What the manager delivers wins over `.env`. If the application does not see a change in `.env`,
  look for the same name in the manager.
- Put the start command in `package.json` only with the user's yes, because then everyone in the
  team needs the manager to start the application.

## Moving from .env to the manager
1. In `.env.example`, change the variables that move to `Value: secret in manager`. The passwords
   of local services stay in `.env`.
2. Ask the user to create them in the manager, with the format above.
3. Run `present` to check that they arrive, and start the application through the manager.
4. Run `check`. It says which lines the user can now delete from `.env`.

Do not upload the complete `.env` with a command: it would also send the local values.

## Staging and main
- Prefer the official connection between the manager and the hosting, so nobody copies values by
  hand. The user authorizes it. If there is none, the user writes them in the variables panel.
- In Vercel, ask them to choose the type "Secret", so that nobody can read the value later.
- Changing a value there can need a new deployment. Ask first, as the `workflow` skill says.
- Give each person access only to the environments they need, and use two-step verification.
- Ask who else can enter the manager. If only one person can, and they lose the account, the
  project loses its secrets.

Official pages:
- https://infisical.com/docs/cli/usage
- https://infisical.com/docs/documentation/guides/local-development
- https://docs.doppler.com/docs/accessing-secrets
- https://docs.doppler.com/docs/setting-secrets
- https://vercel.com/docs/environment-variables/sensitive-environment-variables
