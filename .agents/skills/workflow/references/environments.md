# Moving changes between environments

The conditions and commands to merge are in section 5 of the `workflow` skill.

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
   how to go back.
