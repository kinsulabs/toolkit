// Compares the files on the disk with the plan, before the commit.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACTION } from './plan.mjs';
import { readBlob } from './repositories.mjs';

const MARKERS = /^(<{7} yours|>{7} toolkit)$/m;
const ANSWERS_FILE = 'PROJECT.md';
const TABLE_LINE = /^\|[\s:|-]+$/;

const readLf = (path) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');

/** The filled rows of PROJECT.md, to find them again after the update. The titles of the tables do not count. */
function filledRows(text) {
  return text.split(/\r?\n/)
    .filter((line, index, lines) => line.startsWith('|') && !line.includes('[TO FILL]')
      && !TABLE_LINE.test(line) && !TABLE_LINE.test(lines[index + 1] ?? ''))
    .map((line) => line.replace(/\s+/g, ' ').trim());
}

function problemOf(project, { path, action, content }) {
  const target = join(project.dir, path);
  if (action === ACTION.DELETE) return existsSync(target) ? 'it should not exist anymore' : null;
  if (content === undefined) return null;
  if (!existsSync(target)) return 'it is missing';
  if ([ACTION.REPLACE, ACTION.ADD].includes(action)) {
    const isEqual = readFileSync(target, 'latin1').replaceAll('\r\n', '\n') === content.toString('latin1').replaceAll('\r\n', '\n');
    return isEqual ? null : 'it is not the same as the new version';
  }
  if (MARKERS.test(readLf(target))) return 'a conflict is not solved';
  if (path.endsWith('.json')) {
    try {
      JSON.parse(readLf(target));
    } catch {
      return 'it is not valid JSON';
    }
  }
  return null;
}

/** The files that are not as the plan says. */
export function findProblems(project, items) {
  return items.map((item) => [item.path, problemOf(project, item)])
    .filter(([, problem]) => problem).map(([path, problem]) => `${path}: ${problem}`);
}

export function verifyPlan(project, { items, to }) {
  const problems = findProblems(project, items);

  if (project.files.has(ANSWERS_FILE)) {
    const path = join(project.dir, ANSWERS_FILE);
    const now = new Set(existsSync(path) ? filledRows(readLf(path)) : []);
    const before = filledRows(readBlob(project.dir, project.files.get(ANSWERS_FILE).id).toString('utf8'));
    for (const row of before.filter((line) => !now.has(line))) problems.push(`${ANSWERS_FILE}: this row changed or is missing: ${row}`);
  }

  if (problems.length > 0) {
    console.log(`Review:\n- ${problems.join('\n- ')}`);
    return 1;
  }
  console.log(`Everything is correct. The toolkit is in version ${to}.`);
  return 0;
}
