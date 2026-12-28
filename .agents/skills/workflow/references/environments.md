# Moving changes between environments

The conditions and commands to merge are in section 5 of the `workflow` skill.

**Before `main`, follow this order.** If the project uses `staging`, do it before moving to `staging`, so you
test exactly what you will publish. The checks go first, because what they find is corrected in `development`:
1. **Security:** check the dependencies, as `references/dependencies.md` of the `security` skill says. Before the
   first publication, offer its audit too.
2. **Data of people:** if the product uses it, follow "Before publishing" of the `compliance` skill, and tell the
   user what is missing.
3. **Version:** follow section 3 of the `versions` skill. After the merge into `main`, continue with its
   section 4.

The initial setup does not need this list. A user who decided not to use versions skips only step 3.

To move changes to the next environment, wait until the user asks. Then:
1. Show what it includes: `git fetch`, then
   `git log --oneline origin/staging..origin/development`, with the right names.
2. Create the pull request between the two branches, such as
   `gh pr create --base staging --head development`. Its title says the movement, such
   as `chore: move development to staging`. The description lists the tasks it includes.
3. For `main`, find the tasks with
   `git log origin/main..origin/development --format=%B`, or from `origin/staging`, and
   look for the lines that start with `Task:`. Then:
   - GitHub Issues: nothing else. The automation reads those lines.
   - Linear: write `Fixes ENG-123, ENG-124` in the description. Do not write it in a pull
     request to `staging`.
   - Jira: add the keys when you merge:
     `gh pr merge <number> --merge --body "ABC-123 ABC-124 #done"`. Use the name of the
     transition in that Jira project.
4. Before `main`, confirm that the user tested it in the previous environment, and say
   how to go back. If the project has `smoke.yml`, its last run in `staging` must have passed.
5. If the changes include a migration of the database, read `references/migrations.md` of the
   `database` skill before you ask for the merge.
