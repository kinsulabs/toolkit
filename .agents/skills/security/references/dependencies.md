# Dependencies with vulnerabilities

`terminal` says how to check a package **before** you install it, and how many days to wait for a new version. This
page is about the ones that are **already** in the project.

## When to check
| Moment | What to do |
|---|---|
| A task adds or updates a dependency | Check, and fix what appears, in the same task |
| Before publishing in `main` | Check, and look for warnings of the framework |
| The user says "security audit" | Check everything |

## How
1. Run the check of the package manager of the project: `npm audit`, `pnpm audit`, `yarn npm audit`, or
   `bun audit`. In npm, `npm audit --omit=dev` shows only what is published.
2. **It only knows vulnerabilities that were already reported.** Zero does not mean that everything is good. Look also at
   the official warnings of the framework, the authentication tool, and the database access.
3. Run `npm audit signatures` to check that the packages are the ones of the registry.
4. If the project is on GitHub, propose turning on the alerts of Dependabot. The user decides.

## How to decide
| What it says | What to do |
|---|---|
| Critical or high, and the product uses that part | Fix it now. In production, it is an urgent fix |
| Critical or high, only in development tools | Fix it in this task |
| Medium or low | Fix it in this task, if there is a corrected version |
| There is no corrected version | Look for another package or turn off that part. Tell the user, and leave a task |
| A malicious package was installed | Stop. Follow `incident.md`: the computer and the keys can be affected |

- **A security correction does not wait** the 7 days. Follow the exception in
  `references/installing.md` of `terminal`.
- Never run `npm audit fix --force`: it can change to versions that break the project. Update one package, check
  the types and the build, and make one commit. The tests run at the end, as `tracking` says.
- If the vulnerable package belongs to another one, update the one that brings it. Use `overrides` only if there is no
  other way, and write why.
- Read what the vulnerability needs to happen. If it cannot happen in this project, explain why, and update it anyway
  when you can.
- Remove the dependencies that nobody uses.

## Criteria for the plan
- [ ] The check of dependencies shows no problem that has a correction

Official pages:
- https://docs.npmjs.com/auditing-package-dependencies-for-security-vulnerabilities
- https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components (a real case)
- https://www.verizon.com/about/news/breach-industry-wide-dbir-finds
