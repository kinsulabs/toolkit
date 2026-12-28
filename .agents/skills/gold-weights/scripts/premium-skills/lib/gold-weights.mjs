// Reads the downloaded versions of Gold Weights, and checks that the package is complete.

import { firstVersion, git, publishedVersions, readBlob, tryGitText } from '../../../../toolkit-update/scripts/update-toolkit/lib/repositories.mjs';
import { UserError } from '../../../../toolkit-update/scripts/update-toolkit/lib/user-error.mjs';

export const REPOSITORY = 'kinsulabs/gold-weights';
export const LIST_FILE = '.agents/GOLD-WEIGHTS.md';
/** The download lives here only from check to verify, so that apply writes what the user saw. */
export const DOWNLOAD_REF = 'refs/kinsulabs/gold-weights';

const FIRST_TOOLKIT = '1.6.0';
const NEEDED_TOOLKIT = /^Needs the KinsuLabs toolkit (\d+\.\d+\.\d+) or later\.?$/m;
const LISTED_PATH = /^- `([^`]+)`$/gm;
/** The only places where a premium skill can write. The first group with a value is its name. */
const PREMIUM_PATH = /^(?:\.(?:agents|claude|github)\/skills\/([a-z0-9]+(?:-[a-z0-9]+)*)\/|docs\/skills\/([a-z0-9]+(?:-[a-z0-9]+)*)\.pdf)$/;
const ONLY_IN_THE_REPOSITORY = ['README.md', 'LICENSE', '.gitattributes', '.gitignore'];

const isInside = (path, listed) => (listed.endsWith('/') ? path.startsWith(listed) : path === listed);

function isOlder(version, other) {
  const [left, right] = [version, other].map((text) => text.split('.').map(Number));
  const index = left.findIndex((number, position) => number !== right[position]);
  return index !== -1 && left[index] < right[index];
}

export function assertToolkitVersion(project, needed = FIRST_TOOLKIT) {
  if (project.version && !isOlder(project.version, needed)) return;
  throw new UserError(`Nothing was changed. This project has the toolkit ${project.version ?? 'from before 1.0.0'}, and Gold Weights needs ${needed} or later. Say "update toolkit" first.`);
}

/** Map of skill -> its listed paths, from the text before the first version. */
function listedSkills(text) {
  const skills = new Map();
  for (const [, path] of text.split(/^## /m)[0].matchAll(LISTED_PATH)) {
    if (path === LIST_FILE) continue;
    const match = path.match(PREMIUM_PATH);
    if (!match) throw new UserError(`Nothing was changed. The list of Gold Weights has a path that is not allowed: ${path}`);
    const name = match[1] ?? match[2];
    skills.set(name, [...(skills.get(name) ?? []), path]);
  }
  return skills;
}

/** A package with an error is reported to KinsuLabs. It never reaches the project. */
function findPackageErrors(files, skills) {
  const paths = [...files.keys()];
  const listed = [...skills.values()].flat();
  return [
    ...listed.filter((path) => !paths.some((file) => isInside(file, path))).map((path) => `${path} is in the list, but it does not exist`),
    ...[...skills.keys()].flatMap((name) => ['SKILL.md', 'LICENSE.txt'].map((file) => `.agents/skills/${name}/${file}`))
      .filter((path) => !files.has(path)).map((path) => `${path} is missing`),
    ...paths.filter((path) => path !== LIST_FILE && !ONLY_IN_THE_REPOSITORY.includes(path) && !listed.some((other) => isInside(path, other)))
      .map((path) => `${path} is not in the list`),
    ...paths.filter((path) => files.get(path).isLink).map((path) => `${path} is a link`),
  ];
}

export function openGoldWeights(project) {
  const commit = tryGitText(project.dir, 'rev-parse', '--verify', '--quiet', `${DOWNLOAD_REF}^{commit}`);
  if (commit === null) throw new UserError('Nothing was changed. Run check first.');
  const versions = publishedVersions(project.dir, commit);
  const { files } = versions[0];
  const text = files.has(LIST_FILE) ? readBlob(project.dir, files.get(LIST_FILE).id).toString('utf8') : '';
  const number = firstVersion(text);
  const skills = listedSkills(text);
  const errors = number && skills.size > 0 ? findPackageErrors(files, skills) : [`${LIST_FILE} has no version or no skills`];
  if (errors.length > 0) throw new UserError(`Nothing was changed. The published version of Gold Weights has an error. Tell KinsuLabs:\n- ${errors.join('\n- ')}`);

  return {
    versions,
    number,
    text,
    files,
    neededToolkit: text.match(NEEDED_TOOLKIT)?.[1] ?? FIRST_TOOLKIT,
    skills: [...skills].map(([name, listed]) => ({ name, listed, paths: [...files.keys()].filter((path) => listed.some((other) => isInside(path, other))) })),
    /** Files that a premium version published, and that the newest one does not have. */
    retired: [...new Set(versions.flatMap((version) => [...version.files.keys()]))]
      .filter((path) => !files.has(path) && /^(?:\.(?:agents|claude|github)|docs)\/skills\//.test(path)),
  };
}

export function forgetDownload(project) {
  git(project.dir, 'update-ref', '-d', DOWNLOAD_REF);
}
