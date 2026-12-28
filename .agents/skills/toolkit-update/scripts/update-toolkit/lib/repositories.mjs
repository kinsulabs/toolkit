// Reads the project and every published version of the toolkit from Git.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { relative } from 'node:path';
import { UserError } from './user-error.mjs';

const PROTECTED_BRANCHES = ['main', 'master', 'development', 'staging'];
const VERSION_FILE = '.agents/TOOLKIT.md';
const SYMLINK = '120000';

function runGit(dir, args, input = '') {
  return execFileSync('git', ['-C', dir, ...args], { input, maxBuffer: 2 ** 28, stdio: ['pipe', 'pipe', 'pipe'] });
}

export function git(dir, ...args) {
  return runGit(dir, args);
}

export function gitText(dir, ...args) {
  return git(dir, ...args).toString('utf8').trim();
}

export function tryGitText(dir, ...args) {
  try {
    return gitText(dir, ...args);
  } catch {
    return null;
  }
}

/** Map of path -> { id, isLink } with the files of one commit. */
function filesOf(dir, commit) {
  const files = new Map();
  for (const entry of git(dir, 'ls-tree', '-r', '-z', '--full-tree', commit).toString('utf8').split('\0')) {
    const match = entry.match(/^(\d+) blob ([0-9a-f]+)\t([\s\S]+)$/);
    if (match) files.set(match[3], { id: match[2], isLink: match[1] === SYMLINK });
  }
  return files;
}

/** Reads many files with one process, because starting Git for each one is slow on Windows. */
export function readBlobs(dir, ids) {
  const blobs = new Map();
  const wanted = [...new Set(ids)];
  if (wanted.length === 0) return blobs;
  const output = runGit(dir, ['cat-file', '--batch'], `${wanted.join('\n')}\n`);
  let position = 0;
  for (const id of wanted) {
    const end = output.indexOf('\n', position);
    const [, type, size] = output.toString('utf8', position, end).split(' ');
    if (type !== 'blob') throw new Error(`Git could not read ${id}`);
    blobs.set(id, output.subarray(end + 1, end + 1 + Number(size)));
    position = end + 1 + Number(size) + 1;
  }
  return blobs;
}

export function readBlob(dir, id) {
  return readBlobs(dir, [id]).get(id);
}

/** Every published version, the newest first, with all its files. */
export function publishedVersions(dir, commit) {
  const log = git(dir, 'log', '--first-parent', '-m', '--reverse', '--root', '--raw', '-z', '--no-abbrev', '--no-renames',
    '--format=commit %H', commit).toString('utf8').split('\0');
  const versions = [];
  let files = new Map();
  for (let index = 0; index < log.length; index += 1) {
    const start = log[index].match(/^\n?commit ([0-9a-f]+)/);
    if (start) {
      files = new Map(files);
      versions.unshift({ id: start[1], files });
    }
    const change = log[index].match(/:\d+ (\d+) [0-9a-f]+ ([0-9a-f]+) ([A-Z])$/);
    if (!change) continue;
    index += 1;
    if (change[3] === 'D') files.delete(log[index]);
    else files.set(log[index], { id: change[2], isLink: change[1] === SYMLINK });
  }
  return versions;
}

/** The ID that Git gives to a text when its line endings are LF. */
export function idWithLf(content, idLength) {
  const text = Buffer.from(content.toString('latin1').replaceAll('\r\n', '\n'), 'latin1');
  const algorithm = idLength === 64 ? 'sha256' : 'sha1';
  return createHash(algorithm).update(`blob ${text.length}\0`).update(text).digest('hex');
}

/** The first version of the list of versions, or null in a project from before that list. */
function versionIn(dir, files) {
  const file = files.get(VERSION_FILE);
  return file ? firstVersion(readBlob(dir, file.id).toString('utf8')) : null;
}

export function firstVersion(text) {
  return text.match(/^## (\d+\.\d+\.\d+)\b/m)?.[1] ?? null;
}

export function openProject(dir) {
  const top = tryGitText(dir, 'rev-parse', '--show-toplevel');
  if (top === null) throw new UserError('This folder does not use Git. It is needed to be able to go back.');
  if (tryGitText(dir, 'rev-parse', '--show-prefix') !== '') {
    throw new UserError(`Run it from the root of the project: ${top}`);
  }
  const commit = tryGitText(dir, 'rev-parse', '--verify', 'HEAD');
  if (commit === null) throw new UserError('The project has no commits. Save it in Git first.');
  const files = filesOf(dir, commit);
  return {
    dir,
    commit,
    files,
    version: versionIn(dir, files),
    gitDir: gitText(dir, 'rev-parse', '--absolute-git-dir'),
    /** Which of these files were in the project before, and are not there now. */
    findDeleted: (paths) => new Set(paths.length === 0 ? [] : git(dir, 'log', '--diff-filter=D', '--no-renames', '--name-only',
      '--format=', '-z', commit, '--', ...paths).toString('utf8').split('\0').map((path) => path.trim())),
  };
}

export function openToolkit(scriptDir, project) {
  const dir = tryGitText(scriptDir, 'rev-parse', '--show-toplevel');
  if (dir === null || dir === gitText(project.dir, 'rev-parse', '--show-toplevel')) {
    throw new UserError('Run the script of the downloaded copy of the toolkit, not the one of the project.');
  }
  const commit = gitText(dir, 'rev-parse', 'HEAD');
  if (tryGitText(project.dir, 'cat-file', '-e', `${commit}^{commit}`) === null) {
    throw new UserError('The copy of the toolkit is not connected to this project. Create it as the skill says.');
  }
  if (gitText(dir, 'rev-parse', '--is-shallow-repository') === 'true'
    && gitText(dir, 'rev-list', '--first-parent', '--count', commit) === '1') {
    throw new UserError('The copy has only the last version. Download it again without --depth.');
  }

  // The newest first. Every published version is needed to know which files the user changed.
  const versions = publishedVersions(dir, commit);
  const lists = readBlobs(dir, versions.map(({ files }) => files.get(VERSION_FILE)?.id).filter(Boolean));
  for (const version of versions) {
    const list = lists.get(version.files.get(VERSION_FILE)?.id);
    version.number = list ? firstVersion(list.toString('utf8')) : null;
  }
  if (!versions[0].number) throw new UserError(`The copy has no ${VERSION_FILE}. Nothing was changed.`);
  return { dir, versions, latest: versions[0], versionFile: VERSION_FILE };
}

export function assertWorkBranch(project) {
  const branch = tryGitText(project.dir, 'symbolic-ref', '--short', 'HEAD');
  if (branch === null || PROTECTED_BRANCHES.includes(branch)) {
    throw new UserError(`Nothing was written. Create a work branch first. Current branch: ${branch ?? 'none'}`);
  }
}

/** `ignored` are the paths that do not count, such as the downloaded copy of the toolkit. */
export function assertNoPendingChanges(project, ignored = []) {
  const pending = git(project.dir, 'status', '--porcelain', '-z', '--untracked-files=all', '--', '.', ...ignored.map((path) => `:(exclude)${path}`))
    .toString('utf8').split('\0').filter(Boolean);
  if (pending.length > 0) {
    throw new UserError(`Nothing was written. There are changes without a commit:\n- ${pending.slice(0, 20).join('\n- ')}`);
  }
}

/** Everything that must be true before writing, so that the last commit is always a way back. */
export function assertReadyToWrite(project, toolkit) {
  assertWorkBranch(project);
  assertNoPendingChanges(project, [relative(project.dir, toolkit.dir).replaceAll('\\', '/')]);
}
