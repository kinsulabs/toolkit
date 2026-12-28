// Decides what happens with each premium skill. It only reads.
// A skill is one unit: if the user changed one of its files, none of them is replaced.

import { ACTION, closestId, goesThroughLink, isOnDisk, newEntries, normalizeIds, publishedIds } from '../../../../toolkit-update/scripts/update-toolkit/lib/plan.mjs';
import { firstVersion, git, readBlob, readBlobs, tryGitText } from '../../../../toolkit-update/scripts/update-toolkit/lib/repositories.mjs';
import { UserError } from '../../../../toolkit-update/scripts/update-toolkit/lib/user-error.mjs';
import { LIST_FILE } from './gold-weights.mjs';

export const STATE = {
  READY: 'ready',
  ADD: 'add',
  UPDATE: 'update',
  CHANGED: 'changed by the user',
  OWN: 'a skill of the user',
  LINK: 'link',
  DELETED: 'deleted by the user',
};

/** Whether this project ever had a published file here. If not, a skill with the same name belongs to the user. */
function hadPublishedFile(project, skill, published) {
  const ids = new Set(skill.paths.flatMap((path) => [...(published.get(path) ?? [])]));
  const history = git(project.dir, 'log', '--format=', '--raw', '--no-abbrev', '--no-renames', '-m', project.commit, '--', ...skill.listed).toString('utf8');
  return (history.match(/\b[0-9a-f]{40,64}\b/g) ?? []).some((id) => ids.has(id));
}

/** What the user changed, compared with the published text that is most similar to theirs. */
function differenceOf(project, path, baseId) {
  const text = git(project.dir, 'diff', '--no-color', '--no-ext-diff', '--no-textconv', '--ignore-space-at-eol', baseId, project.files.get(path).id).toString('utf8');
  const start = text.indexOf('@@');
  return { path, text: start === -1 ? 'It is not a text.' : text.slice(start).trimEnd() };
}

function planSkill(project, goldWeights, published, ids, skill, { isFirstTime, isReplaced }) {
  const { name, paths, listed } = skill;
  const latestId = (path) => goldWeights.files.get(path).id;
  const isInProject = (path) => project.files.has(path);
  const own = [...project.files.keys()].filter((path) => listed.some((other) => path.startsWith(other)));

  if (paths.some((path) => goesThroughLink(project.dir, path))) return { name, state: STATE.LINK, write: [] };
  const wasInstalled = paths.some((path) => published.get(path).has(ids.get(path))) || hadPublishedFile(project, skill, published);
  const isTaken = own.length > 0 || paths.some((path) => !isInProject(path) && isOnDisk(project.dir, path));
  if (isTaken && !wasInstalled) return { name, state: STATE.OWN, write: [] };
  if (isReplaced) return { name, state: STATE.UPDATE, write: paths.filter((path) => ids.get(path) !== latestId(path)) };
  if (!isInProject(`.agents/skills/${name}/SKILL.md`)) {
    return wasInstalled && !isFirstTime ? { name, state: STATE.DELETED, write: [] } : { name, state: STATE.ADD, write: paths };
  }

  const deleted = project.findDeleted(paths.filter((path) => !isInProject(path)));
  const wanted = paths.filter((path) => !deleted.has(path) && ids.get(path) !== latestId(path));
  const changed = wanted.filter((path) => isInProject(path) && !published.get(path).has(ids.get(path)))
    .map((path) => ({ path, baseId: closestId(project, path, goldWeights.versions) }));
  if (changed.length === 0) return { name, state: wanted.length > 0 ? STATE.UPDATE : STATE.READY, write: wanted };

  const isBehind = wanted.length > changed.length || changed.some(({ path, baseId }) => baseId !== latestId(path));
  return { name, state: STATE.CHANGED, isBehind, write: [], differences: changed.map(({ path, baseId }) => differenceOf(project, path, baseId)) };
}

function assertKnown(names, skills) {
  const unknown = names.filter((name) => !skills.some((skill) => skill.name === name));
  if (unknown.length > 0) {
    throw new UserError(`Nothing was changed. Gold Weights has no skill with this name: ${unknown.join(', ')}. It has: ${skills.map(({ name }) => name).join(', ')}`);
  }
}

export function createPlan(project, goldWeights, replaced = []) {
  assertKnown(replaced, goldWeights.skills);
  const published = publishedIds(goldWeights.versions);
  const ids = normalizeIds(project, published);
  const listId = project.files.get(LIST_FILE)?.id;
  const from = listId ? firstVersion(readBlob(project.dir, listId).toString('utf8')) : null;
  const skills = goldWeights.skills.map((skill) => planSkill(project, goldWeights, published, ids, skill, {
    isFirstTime: !listId,
    isReplaced: replaced.includes(skill.name),
  }));

  const write = skills.flatMap((skill) => skill.write);
  // The list alone, without any of its skills, would send the agent to files that are not there.
  const isListWanted = (listId || write.length > 0) && ids.get(LIST_FILE) !== goldWeights.files.get(LIST_FILE).id;
  if (isListWanted) write.push(LIST_FILE);
  const added = write.filter((path) => !project.files.has(path));
  const ignored = added.length > 0 ? tryGitText(project.dir, 'check-ignore', '--', ...added) : null;
  if (ignored) throw new UserError(`Nothing was changed. Git ignores these files in this project, so they would not be saved:\n- ${ignored.split('\n').join('\n- ')}\nReview .gitignore with the user.`);

  const contents = readBlobs(project.dir, write.map((path) => goldWeights.files.get(path).id));
  return {
    from,
    to: goldWeights.number,
    skills,
    isListChanged: Boolean(listId) && !published.get(LIST_FILE).has(ids.get(LIST_FILE)),
    retired: goldWeights.retired.filter((path) => project.files.has(path)),
    news: newEntries(goldWeights.text, from),
    items: write.map((path) => ({
      path,
      action: project.files.has(path) ? ACTION.REPLACE : ACTION.ADD,
      content: contents.get(goldWeights.files.get(path).id),
    })),
  };
}
