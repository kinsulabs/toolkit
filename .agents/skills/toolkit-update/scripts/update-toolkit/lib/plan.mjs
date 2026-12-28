// Decides what happens with each file. It only reads.

import { lstatSync } from 'node:fs';
import { join } from 'node:path';
import { idWithLf, readBlob, readBlobs } from './repositories.mjs';
import { differentLines, mergeJson, mergeText } from './merge.mjs';
import { UserError } from './user-error.mjs';

/** Files that belong to the user as soon as they change them. The update never opens them again. */
const USER_FILES = [
  'README.md', 'LICENSE', 'RULES.md',
  'docs/PROGRESS.md', 'docs/PROGRESS_ARCHIVE.md', 'docs/DECISIONS.md',
];
const LINE_LISTS = ['.gitignore', '.gitattributes'];
const LOCKFILE = 'package-lock.json';
const MANIFEST = 'package.json';
/** With fewer equal files, the project probably did not start from the toolkit. */
const MINIMUM_MATCHES = 5;

export const ACTION = {
  REPLACE: 'replace',
  ADD: 'add',
  COMBINE: 'combine',
  CONFLICT: 'conflict',
  DELETE: 'delete',
  KEEP: 'keep',
  REVIEW: 'review',
  ABSENT: 'absent',
};

/** The IDs with which each file was published, the newest first. */
export function publishedIds(versions) {
  const published = new Map();
  for (const { files } of versions) {
    for (const [path, { id }] of files) {
      if (!published.has(path)) published.set(path, new Set());
      published.get(path).add(id);
    }
  }
  return published;
}

/** Reads the user's files with LF, because Windows can save the same text with other line endings. */
export function normalizeIds(project, published) {
  const shared = [...project.files].filter(([path]) => published.has(path));
  const isUnknown = ([path, { id, isLink }]) => !isLink && !published.get(path).has(id);
  const contents = readBlobs(project.dir, shared.filter(isUnknown).map(([, { id }]) => id));
  return new Map(shared.map(([path, { id }]) => [path, contents.has(id) ? idWithLf(contents.get(id), id.length) : id]));
}

/** The version that the project has: the one with more equal files. In a tie, the oldest. */
function findInstalled(toolkit, project, ids) {
  const sameNumber = toolkit.versions.filter(({ number }) => number === project.version);
  const candidates = project.version && sameNumber.length > 0 ? sameNumber : toolkit.versions;
  let best = null;
  for (const version of candidates) {
    let matches = 0;
    for (const [path, { id }] of version.files) if (ids.get(path) === id) matches += 1;
    if (!best || matches >= best.matches) best = { version, matches };
  }
  if (best.matches < MINIMUM_MATCHES) {
    throw new UserError('This project does not look like one that started from the toolkit. Nothing was changed.');
  }
  return { ...best, candidates };
}

const toText = (content) => content.toString('utf8').replaceAll('\r\n', '\n');

/** The published text that is most similar to the one of the user. */
export function closestId(project, path, candidates) {
  const ownId = project.files.get(path).id;
  const ids = [...new Set(candidates.map(({ files }) => files.get(path)?.id).filter(Boolean))];
  if (ids.length <= 1) return ids[0];
  const contents = readBlobs(project.dir, [ownId, ...ids]);
  const textOf = (id) => toText(contents.get(id));
  return ids.map((id) => ({ id, distance: differentLines(textOf(id), textOf(ownId)) }))
    .reduce((best, item) => (item.distance < best.distance ? item : best)).id;
}

/** If the user deleted the complete folder, such as a skill, its new files are not wanted either. */
function isInDeletedFolder(path, installed, project) {
  const parts = path.split('/').slice(0, -1);
  return parts.some((_, index) => {
    const folder = `${parts.slice(0, index + 1).join('/')}/`;
    const has = (files) => [...files.keys()].some((other) => other.startsWith(folder));
    return has(installed.files) && !has(project.files);
  });
}

/** Writing through a link would change another file, inside or outside the project. */
export function goesThroughLink(dir, path) {
  const parts = path.split('/');
  return parts.some((_, index) => {
    const stat = lstatSync(join(dir, ...parts.slice(0, index + 1)), { throwIfNoEntry: false });
    return stat?.isSymbolicLink() ?? false;
  });
}

export function isOnDisk(dir, path) {
  return lstatSync(join(dir, path), { throwIfNoEntry: false }) !== undefined;
}

function combine(project, path, baseId, nextId) {
  const blobIds = [baseId, project.files.get(path).id, nextId];
  const contents = readBlobs(project.dir, blobIds);
  const versions = blobIds.map((id) => contents.get(id));
  if (versions.some((content) => content.includes(0))) {
    return { action: ACTION.REVIEW, note: 'you changed it, and it is not a text. Yours stays' };
  }
  const texts = versions.map(toText);

  if (path.endsWith('.json')) {
    let result;
    try {
      result = mergeJson(...texts);
    } catch {
      return { action: ACTION.REVIEW, note: 'it is not valid JSON. Yours stays' };
    }
    if (result.text === texts[1] && result.conflicts.length === 0) return { action: ACTION.KEEP };
    return { action: result.conflicts.length > 0 ? ACTION.CONFLICT : ACTION.COMBINE, content: result.text, details: result.conflicts };
  }

  const { text, conflicts } = mergeText(project.gitDir, ...texts, { union: LINE_LISTS.includes(path) });
  if (conflicts > 0) return { action: ACTION.CONFLICT, content: text };
  return text === texts[1] ? { action: ACTION.KEEP } : { action: ACTION.COMBINE, content: text };
}

export function createPlan(project, toolkit) {
  const published = publishedIds(toolkit.versions);
  const ids = normalizeIds(project, published);
  const { version: installed, matches, candidates } = findInstalled(toolkit, project, ids);
  const latest = toolkit.latest.files;
  const deleted = project.findDeleted([...latest.keys()].filter((path) => !project.files.has(path)));
  const isUntouched = (path) => published.get(path).has(ids.get(path)) && !project.files.get(path).isLink;

  function decide(path) {
    const next = latest.get(path);
    const isInProject = project.files.has(path);

    if (isInProject && !next) {
      if (isUntouched(path)) return { action: ACTION.DELETE };
      return installed.files.has(path)
        ? { action: ACTION.REVIEW, note: 'the toolkit does not use it anymore, but you changed it. It stays' }
        : { action: ACTION.KEEP };
    }
    if (!next) return null;
    if (isInProject && ids.get(path) === next.id) return null;
    if (goesThroughLink(project.dir, path)) return { action: ACTION.REVIEW, note: 'it is a link, or it is inside one. It was not changed' };
    if (!isInProject) {
      if (isOnDisk(project.dir, path)) return { action: ACTION.REVIEW, note: 'you have a file with this name that is not in Git. Yours stays' };
      const wasDeleted = installed.files.has(path) || deleted.has(path) || isInDeletedFolder(path, installed, project);
      return { action: wasDeleted ? ACTION.ABSENT : ACTION.ADD };
    }
    if (path === LOCKFILE) return isUntouched(path) && isUntouched(MANIFEST) ? { action: ACTION.REPLACE } : null;
    if (isUntouched(path)) return { action: ACTION.REPLACE };
    if (USER_FILES.includes(path)) return { action: ACTION.KEEP };
    if (!installed.files.has(path)) return { action: ACTION.REVIEW, note: 'you already have your own file with this name. Yours stays' };
    return combine(project, path, closestId(project, path, candidates), next.id);
  }

  const decided = [...published.keys()].sort()
    .map((path) => ({ path, ...decide(path) }))
    .filter(({ action }) => action);
  const isNew = ({ action }) => [ACTION.ADD, ACTION.REPLACE].includes(action);
  const contents = readBlobs(project.dir, decided.filter(isNew).map(({ path }) => latest.get(path).id));
  const items = decided.map((item) => (isNew(item) ? { ...item, content: contents.get(latest.get(item.path).id) } : item));

  const news = readBlob(toolkit.dir, latest.get(toolkit.versionFile).id).toString('utf8');
  return {
    items,
    news: newEntries(news, project.version),
    from: project.version,
    to: toolkit.latest.number,
    recognized: { matches, total: installed.files.size },
    needsInstall: items.some(({ path, content }) => [MANIFEST, LOCKFILE].includes(path) && content !== undefined),
  };
}

/** The entries of the list of versions that the project does not have yet. */
export function newEntries(text, installedNumber) {
  return text.split(/^(?=## )/m).slice(1)
    .reduce((state, entry) => {
      if (state.done || entry.startsWith(`## ${installedNumber} `)) return { ...state, done: true };
      return { ...state, entries: [...state.entries, entry.trim()] };
    }, { entries: [], done: false }).entries;
}
