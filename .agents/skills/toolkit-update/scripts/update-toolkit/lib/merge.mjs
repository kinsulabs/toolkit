// Joins three versions of one file: what the user received (base), what they have now (ours), and
// the new one (theirs).

import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const TABLE_ROW = /^\|\s*([^|]*?)\s*\|/;
const TABLE_LINE = /^\|[\s:|-]+\|?\s*$/;
const CHECKBOX = /^(\s*- \[)([ xX])(\] )(.*)$/;
const LABEL = /^\*\*([^*]+)\*\*/;
const NEW_ROWS = /^<{7} yours\n((?:\|.*\n)+)={7}\n((?:\|.*\n)+)>{7} toolkit\n/gm;
/** The same conflict with the old text, between |||||||. It is empty when nobody changed a row that was there. */
const ONLY_ADDED = /^<{7} yours\n((?:\|.*\n)+)\|{7} before\n={7}\n((?:\|.*\n)+)>{7} toolkit\n/gm;
const TOOL_BLOCKS = /\n*(?:<!-- BEGIN:([\w-]+) -->[\s\S]*?<!-- END:\1 -->\s*)+$/;

/** Three-way merge of Git. `options` are the ones of `git merge-file`, such as `--union`. */
function mergeWithGit(gitDir, base, ours, theirs, options = []) {
  const folder = mkdtempSync(join(gitDir, 'toolkit-update-'));
  try {
    const paths = Object.entries({ ours, base, theirs }).map(([name, text]) => {
      const path = join(folder, name);
      writeFileSync(path, text);
      return path;
    });
    const labels = ['-L', 'yours', '-L', 'before', '-L', 'toolkit'];
    // The own style of the user, such as zdiff3, would add the old text, and the new rows would not be recognized.
    const style = ['-c', 'merge.conflictStyle=merge'];
    const result = spawnSync('git', [...style, 'merge-file', '-p', ...options, ...labels, ...paths], {
      maxBuffer: 2 ** 28,
    });
    if (result.error || result.status === null || result.status > 127) {
      throw new Error(`git merge-file failed: ${result.error?.message ?? result.stderr}`);
    }
    return { text: result.stdout.toString('utf8'), conflicts: result.status };
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

/** Finds the lines that hold an answer or a mark: rows of tables, boxes, and lines such as "**Status:**". */
function answerLines(lines) {
  const found = new Map();
  let section = '';
  lines.forEach((line, index) => {
    if (/^#{1,6} /.test(line)) section = line;
    const box = line.match(CHECKBOX);
    let name = null;
    if (box) name = `box ${box[4].match(LABEL)?.[1] ?? box[4]}`;
    else if (TABLE_ROW.test(line) && !TABLE_LINE.test(line)) name = `row ${line.match(TABLE_ROW)[1]}`;
    else if (LABEL.test(line)) name = `label ${line.match(LABEL)[1]}`;
    if (name === null) return;
    const key = `${section}\n${name}`;
    // A name that appears twice does not identify a line, so Git decides about it.
    found.set(key, found.has(key) ? null : { index, line, box });
  });
  return found;
}

/** A box can have a note after its text, such as the reason why it was not done. */
function findOurs(ours, key, before) {
  if (ours.has(key) || !before.box) return ours.get(key) ?? null;
  const matches = [...ours].filter(([other, value]) => value?.box
    && other.split('\n')[0] === key.split('\n')[0] && value.box[4].startsWith(before.box[4]));
  return matches.length === 1 ? matches[0][1] : null;
}

/**
 * Puts the user's answers in the old and the new text, so Git only compares the rest. Without this,
 * a new row next to an answer would be a conflict.
 */
function carryAnswers(base, ours, theirs) {
  const [baseLines, theirLines] = [base.split('\n'), theirs.split('\n')];
  const [before, mine, after] = [baseLines, ours.split('\n'), theirLines].map(answerLines);
  for (const [key, old] of before) {
    const own = old && findOurs(mine, key, old);
    const next = after.get(key);
    // If the new version does not have the line, the answer has no place: Git shows the conflict.
    if (!own || !next || own.line === old.line) continue;
    if (next.line === old.line) {
      theirLines[next.index] = own.line;
    } else if (old.box && own.box?.[4].startsWith(old.box[4]) && next.box) {
      const note = own.box[4].slice(old.box[4].length);
      theirLines[next.index] = `${next.box[1]}${own.box[2]}${next.box[3]}${next.box[4]}${note}`;
    } else {
      continue;
    }
    baseLines[old.index] = own.line;
  }
  return [baseLines.join('\n'), theirLines.join('\n')];
}

/** How many lines changed between a published text and the one of the user, without counting the answers. */
export function differentLines(base, ours) {
  const [published] = carryAnswers(base, ours, base);
  const counts = new Map();
  for (const line of published.split('\n')) counts.set(line, (counts.get(line) ?? 0) + 1);
  for (const line of ours.split('\n')) counts.set(line, (counts.get(line) ?? 0) - 1);
  return [...counts.values()].reduce((total, count) => total + Math.abs(count), 0);
}

/** Keeps both when the user and the toolkit only added different rows in the same place of a table. */
function joinNewRows({ text, conflicts }, withOldText, base) {
  const nameOf = (line) => line.match(TABLE_ROW)?.[1];
  const known = new Set(base.split('\n').map(nameOf));
  const added = new Set([...withOldText.matchAll(ONLY_ADDED)].map(([, ours, theirs]) => ours + theirs));
  let joined = 0;
  const result = text.replace(NEW_ROWS, (conflict, ours, theirs) => {
    const names = (ours + theirs).trimEnd().split('\n').map(nameOf);
    const areNew = added.has(ours + theirs) && names.every((name) => name && !known.has(name)) && new Set(names).size === names.length;
    if (!areNew) return conflict;
    joined += 1;
    return ours + theirs;
  });
  return { text: result, conflicts: conflicts - joined };
}

export function mergeText(gitDir, base, ours, theirs, { union = false } = {}) {
  // Tools such as Next.js keep their own blocks at the end of AGENTS.md. They are not compared.
  const blocks = TOOL_BLOCKS.test(base) ? null : ours.match(TOOL_BLOCKS);
  const own = blocks ? `${ours.slice(0, blocks.index)}\n` : ours;
  const [oldText, newText] = carryAnswers(base, own, theirs);
  let result = mergeWithGit(gitDir, oldText, own, newText, union ? ['--union'] : []);
  if (result.conflicts > 0) {
    const { text: withOldText } = mergeWithGit(gitDir, oldText, own, newText, ['--diff3']);
    result = joinNewRows(result, withOldText, oldText);
  }
  if (blocks) result.text = result.text.replace(/\n*$/, '') + blocks[0];
  return result;
}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function mergeValue(base, ours, theirs, path, conflicts) {
  if (isSame(ours, theirs) || isSame(base, theirs)) return ours;
  if (isSame(base, ours)) return theirs;
  if (isObject(ours) && isObject(theirs)) {
    const old = isObject(base) ? base : {};
    const result = {};
    for (const key of new Set([...Object.keys(ours), ...Object.keys(theirs)])) {
      const value = mergeValue(old[key], ours[key], theirs[key], [...path, key], conflicts);
      if (value !== undefined) result[key] = value;
    }
    return result;
  }
  if (Array.isArray(ours) && Array.isArray(theirs)) {
    const has = (list, item) => (Array.isArray(list) ? list : []).some((other) => isSame(other, item));
    const kept = ours.filter((item) => has(theirs, item) || !has(base, item));
    return [...kept, ...theirs.filter((item) => !has(ours, item) && !has(base, item))];
  }
  conflicts.push(`${path.join('.')}: yours ${JSON.stringify(ours) ?? 'removed'}, toolkit ${JSON.stringify(theirs) ?? 'removed'}`);
  return ours;
}

/** Merges by key, not by line. When both changed the same value, it keeps the user's one and reports it. */
export function mergeJson(base, ours, theirs) {
  const conflicts = [];
  const own = JSON.parse(ours);
  const merged = mergeValue(JSON.parse(base), own, JSON.parse(theirs), [], conflicts);
  if (isSame(own, merged)) return { text: ours, conflicts };
  const indent = ours.match(/^([ \t]+)"/m)?.[1] ?? '  ';
  return { text: `${JSON.stringify(merged, null, indent)}\n`, conflicts };
}
