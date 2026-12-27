# Special cases of versions

Open only the section that you need.

## The first version
Look first: `git tag --list "v[0-9]*"`, the version file, and if the application already has users. If the
project started as a clone of the toolkit, it can have the tags of the toolkit. A tag counts only if its
version file and its `CHANGELOG.md` are from this project. If one does not, show it and ask.

Ask these questions together, with the recommended option first:
1. **How do we number the versions?** Semantic, such as `1.4.2` (recommended), or by date, such as `2026.12.0`.
   Explain the difference in one line, for this project.
2. **Who uses it today?** It decides the first number of the semantic system:

   | Who uses it | First version |
   |---|---|
   | Only the team, or a few testers | `0.1.0` |
   | Real people or customers, or they will from today | `1.0.0` |

3. **On GitHub: do we block the published versions?** (recommended). GitHub then rejects any change to the tag and the files
   of a new release. It does not affect the ones that already exist. With their yes:
   `gh api --method PUT "repos/{owner}/{repo}/immutable-releases"`. It needs an administrator. Check it with the
   same address and no `--method`: an error 404 means that it is off. Undo it with `--method DELETE`.

If the user does not want versions yet, do not insist. Write it in `docs/DECISIONS.md`, move the changes as `workflow`
says, and do not offer it again until they ask.

Then follow section 3 of the skill. Create `CHANGELOG.md` with this introduction, in the "Documentation"
language, and its first entry:

```
# Changelog

What changed in each version of this project, the newest first. The numbers follow
[Semantic Versioning](https://semver.org/), and the format is based on
[Keep a Changelog](https://keepachangelog.com/en/2.0.0/).

## 0.1.0 - 2026-12-27

### Added
- The first version: people can create an account and register their sales
```

- For calendar numbers, write instead: "The numbers are the year, the month, and the order in that month".
- Do not rebuild the history of a project that already existed. Summarize what it does today.
- For a package or an API, say in the README what others can use. That is what the number protects.
- Write the decision about the system in `docs/DECISIONS.md`, as `tracking` says.

## An urgent fix
It goes from `main`, and it is a new PATCH: `1.5.0` to `1.5.1`. Follow `references/urgent-fixes.md` of `workflow`, and
in the same `fix/` branch:
1. After the correction, change the number and add the entry, with only that correction. They do not need
   another branch.
2. After the yes and the merge into `main`, continue with steps 2 to 5 of section 4 of the skill.
3. When you bring it back to `development`, keep the entries of both sides in `CHANGELOG.md`, the newest number
   first. In the version file, keep the highest number.
4. If `development` had already prepared the same number, that one has not been published, so it takes the next one.

## A published version has a problem
Do not delete it or move its tag: someone could already have it, and two different codes would have the same
name.

| Problem | What to do |
|---|---|
| It has a bug | A new PATCH with the correction |
| It must go back to how it was | `git revert`, and publish it as a new PATCH. The number never goes down. First check if the database changed, because the previous code may not work with it |
| It broke something by accident in a MINOR or a PATCH | Publish a new version that makes it work again. If the change must stay, publish it as a MAJOR |
| Nobody should use it, because it is dangerous or loses data | Publish the correction, add `[YANKED]` at the end of its title in `CHANGELOG.md`, and say why. In npm, `npm deprecate`, with a yes |
| The tag has the wrong commit, and it is only on your computer | Create it again. Nobody saw it. Deleting it needs a yes |
| The tag has the wrong commit, and it was uploaded | It stays. Publish a new PATCH |
| The text of the GitHub Release has a mistake | It can be corrected, with a yes. Correct `CHANGELOG.md` too |

## Test versions
Only when people outside the team test before everyone. `staging` does not need one.
- Write the version that will come, a hyphen, the stage, and its order: `1.5.0-beta.1`, then `1.5.0-beta.2`, and at the
  end `1.5.0`. They come before `1.5.0`.
- Stages: `alpha`, incomplete; `beta`, complete and with possible bugs; `rc`, ready if nothing fails.
- The tag goes on the commit that the testers receive. Add `--prerelease` to `gh release create`, so
  that GitHub does not show it as the latest version. In npm, add `--tag beta`, or everyone would install it.
- The final version has one entry in `CHANGELOG.md`, with everything since the last normal version. To find that
  version, add `--exclude "*-*"` to `git describe`.

## Packages, images, and tools
- **Package:** build it and publish it from the tag, with the same number, and with a yes. npm never lets you use
  a number again, even if you delete it. Preview the files with `npm pack --dry-run`.
- **Monorepo:** one number for the complete product, in the version file of the root. Use one for each part only if
  other people install them apart, with tags such as `api-v1.5.0`.
- **Docker image:** when it is published, add the number to the image that was already tested, such as
  `myapp:1.5.0`. Do not build it again.
- **API:** an address such as `/v1` changes only with a MAJOR, and only if both must work at the same time. Agree with
  the user until when the old one works.
- **Error tracking:** if the project uses it, send the same number, so each error says its version.
- **Old versions:** only the latest one receives corrections, unless the user promised something else.
- **Automatic tools:** do not install one by default. Propose it when the project publishes a package often:
  Release Please, for one or more languages, or Changesets, for a monorepo of JavaScript. They decide with the commits or with what
  the person writes, so someone must still check if there is a break. Then follow the tool, and do not repeat its steps by hand.

Official pages:
- https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases
- https://docs.npmjs.com/cli/commands/npm-version
- https://github.com/googleapis/release-please
- https://github.com/changesets/changesets
