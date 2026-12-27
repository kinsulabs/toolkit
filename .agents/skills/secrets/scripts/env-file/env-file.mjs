#!/usr/bin/env node
// Works with the .env file without ever printing a value.
// Rules and format: ../../SKILL.md. Usage: README.md in this folder, or --help.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const HELP = `Usage: node env-file.mjs <command> [options]

Commands:
  check                 Show the line and the state of each variable, never its value
  sync                  Add to .env the variables of .env.example that are missing
  set <NAME> <value>    Fill an empty variable that is not a secret
  present <NAME>...     Say if this process received each variable. For secrets managers

Options:
  --dir <folder>        Folder of the .env file (default: the current one)
  --dry-run             With sync or set, say what would change and change nothing
  --help                Show this help

Exit codes: 0 everything is ready, 1 something is missing, 2 wrong use or wrong format`;

const KINDS = ['not secret', 'secret in .env', 'secret in manager'];
const SECTION = /^#\s*=+\s*(.+?)\s*=+\s*$/;
const ASSIGNMENT = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=(.*)$/;
const DETAILS = /^#\s*For:\s*(.+?)\s*\|\s*Added:\s*(\d{4}-\d{2}-\d{2})\s*\|\s*Value:\s*(.+?)\s*$/;
const EXAMPLE_TEXT = /^(change[-_ ]?me|replace[-_ ]?me|your[-_ ].*|x{3,}|todo|\.{3}|<.*>|\[.*\])$/i;

class UserError extends Error {}

// --- Reading -----------------------------------------------------------------

function closesQuote(text, quote) {
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '\\' && quote === '"') i += 1;
    else if (text[i] === quote) return true;
  }
  return false;
}

/** Splits a file into variables. Messages never include its text, only line numbers. */
function parse(text) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/);
  const variables = [];
  const unreadable = [];
  let section = null;

  for (let i = 0; i < lines.length; i += 1) {
    const header = lines[i].match(SECTION);
    if (header) {
      section = header[1];
      continue;
    }
    if (/^\s*(#|$)/.test(lines[i])) continue;

    const assignment = lines[i].match(ASSIGNMENT);
    if (!assignment) {
      unreadable.push(i + 1);
      continue;
    }

    const start = i;
    let value = assignment[2].trim();
    const quote = /^["'`]/.test(value) ? value[0] : null;
    if (quote && !closesQuote(value.slice(1), quote)) {
      // A value between quotes can continue on the next lines.
      let end = i + 1;
      while (end < lines.length && !closesQuote(lines[end], quote)) end += 1;
      if (end === lines.length) {
        unreadable.push(start + 1);
        continue;
      }
      value = lines.slice(start, end + 1).join('\n').slice(lines[start].indexOf('=') + 1).trim();
      i = end;
    }

    let firstComment = start;
    while (firstComment > 0 && /^#/.test(lines[firstComment - 1]) && !SECTION.test(lines[firstComment - 1])) {
      firstComment -= 1;
    }
    const comments = lines.slice(firstComment, start);
    const details = comments.map((line) => line.match(DETAILS)).find(Boolean);
    variables.push({
      name: assignment[1],
      section,
      line: start + 1,
      lastLine: i + 1,
      state: stateOf(value),
      kind: details?.[3] ?? null,
      block: lines.slice(firstComment, i + 1),
    });
  }
  return { lines, variables, unreadable };
}

function stateOf(raw) {
  const quoted = raw.match(/^(["'`])([\s\S]*)\1/);
  const value = (quoted ? quoted[2] : raw.replace(/(^|\s)#.*$/, '')).trim();
  if (value === '') return 'empty';
  return EXAMPLE_TEXT.test(value) ? 'example text' : 'filled';
}

/** Stops if .env.example is wrong, before anything uses it. */
function readExample(dir) {
  const path = join(dir, '.env.example');
  if (!existsSync(path)) throw new UserError(`There is no .env.example in ${dir}. Create it first.`);
  const example = parse(readFileSync(path, 'utf8'));
  const problems = example.unreadable.map((line) => `line ${line}: it is not a comment or NAME=value`);
  const seen = new Set();
  for (const { name, line, section, kind, state } of example.variables) {
    if (seen.has(name)) problems.push(`line ${line}: ${name} is repeated`);
    seen.add(name);
    if (!section) problems.push(`line ${line}: ${name} is not in a section`);
    if (!KINDS.includes(kind)) {
      problems.push(`line ${line}: ${name} needs a line "# For: ... | Added: YYYY-MM-DD | Value: ${KINDS.join(' / ')}"`);
    } else if (kind !== 'not secret' && state !== 'empty') {
      problems.push(`line ${line}: ${name} is a secret and has a value. If it is real, treat it as leaked`);
    }
  }
  if (problems.length > 0) throw new UserError(`Fix .env.example first:\n- ${problems.join('\n- ')}`);
  return example;
}

function readEnv(dir) {
  const path = join(dir, '.env');
  return existsSync(path) ? parse(readFileSync(path, 'utf8')) : null;
}

// --- Safety before writing -----------------------------------------------------

function git(dir, ...args) {
  try {
    return execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
}

function assertSafeToWrite(dir) {
  if (git(dir, 'rev-parse', '--is-inside-work-tree') !== 'true') return;
  if (git(dir, 'ls-files', '--', '.env')) {
    throw new UserError('Git is tracking .env. Nothing was written. Take it out of Git first.');
  }
  if (git(dir, 'check-ignore', '.env') === null) {
    throw new UserError('Git does not ignore .env. Nothing was written. Add it to .gitignore first.');
  }
  // Git writes both paths in the same way on every system, so they can be compared as text.
  const gitDir = git(dir, 'rev-parse', '--path-format=absolute', '--git-dir');
  const mainGitDir = git(dir, 'rev-parse', '--path-format=absolute', '--git-common-dir');
  const isWorktree = gitDir !== mainGitDir;
  if (isWorktree && !existsSync(join(dir, '.env'))) {
    throw new UserError('This is a worktree without .env. Link it to the one of the main folder, do not create another.');
  }
}

// --- Commands --------------------------------------------------------------------

function check(dir) {
  const example = readExample(dir);
  const env = readEnv(dir);
  const found = new Map();
  const warnings = [];
  for (const variable of env?.variables ?? []) {
    if (found.has(variable.name)) warnings.push(`line ${variable.line}: repeats the variable of line ${found.get(variable.name).line}`);
    else found.set(variable.name, variable);
  }

  let missing = 0;
  const rows = example.variables.map(({ name, section, kind }) => {
    const variable = found.get(name);
    if (kind === 'secret in manager') {
      if (variable) warnings.push(`line ${variable.line}: ${name} belongs in the secrets manager, not in .env`);
      return ['-', name, 'in the manager', section];
    }
    const state = variable?.state ?? 'not in .env';
    if (state !== 'filled') missing += 1;
    return [variable ? String(variable.line) : '-', name, state, section];
  });

  // Unknown names are not printed: a badly pasted secret can look like a name.
  const known = new Set(example.variables.map(({ name }) => name));
  for (const { name, line } of found.values()) {
    if (!known.has(name)) warnings.push(`line ${line}: this variable is not in .env.example`);
  }
  for (const line of env?.unreadable ?? []) warnings.push(`line ${line}: it is not a comment or NAME=value, or a quote is not closed`);
  for (const other of ['.env.local', '.env.development', '.env.development.local']) {
    if (existsSync(join(dir, other))) warnings.push(`${other} exists, and some tools use it before .env`);
  }

  console.log(env ? join(dir, '.env') : `There is no .env in ${dir}. Run sync.`);
  printTable([['Line', 'Variable', 'State', 'Section'], ...rows]);
  if (warnings.length > 0) console.log(`\nReview:\n- ${warnings.join('\n- ')}`);
  return missing === 0 && warnings.length === 0 ? 0 : 1;
}

function sync(dir, dryRun) {
  const example = readExample(dir);
  assertSafeToWrite(dir);
  const path = join(dir, '.env');
  const original = existsSync(path) ? readFileSync(path, 'utf8') : '';
  const eol = original.includes('\r\n') ? '\r\n' : '\n';
  const env = parse(original);
  if (env.unreadable.length > 0) {
    throw new UserError(`Nothing was written. Ask the user to fix line ${env.unreadable.join(', ')} of .env.`);
  }

  const existing = new Set(env.variables.map(({ name }) => name));
  const additions = example.variables.filter(({ name, kind }) => kind !== 'secret in manager' && !existing.has(name));
  const lines = original === '' ? [] : original.split(/\r?\n/);
  for (const { section, block } of additions) insertBlock(lines, section, block);

  if (additions.length > 0 && !dryRun) {
    writeFileSync(path, `${lines.join(eol).replace(/(\r?\n)+$/, '')}${eol}`, { mode: 0o600 });
  }
  console.log(additions.length === 0 ? 'Nothing to add.' : `${dryRun ? 'Would add' : 'Added'}: ${additions.map(({ name }) => name).join(', ')}`);
  return 0;
}

/** Puts a block at the end of its section, or creates the section at the end of the file. */
function insertBlock(lines, section, block) {
  const start = lines.findIndex((line) => line.match(SECTION)?.[1] === section);
  if (start === -1) {
    while (lines.length > 0 && lines.at(-1).trim() === '') lines.pop();
    if (lines.length > 0) lines.push('');
    lines.push(`# ===== ${section} =====`, '', ...block);
    return;
  }
  let end = lines.findIndex((line, index) => index > start && SECTION.test(line));
  if (end === -1) end = lines.length;
  while (end > start + 1 && lines[end - 1].trim() === '') end -= 1;
  lines.splice(end, 0, '', ...block);
}

function set(dir, [name, value, ...rest], dryRun) {
  if (!name || !value || rest.length > 0) throw new UserError('Use: set <NAME> <value>');
  if (/[\r\n]/.test(value)) throw new UserError('The value must be one line.');
  const variable = readExample(dir).variables.find((item) => item.name === name);
  if (!variable) throw new UserError(`${name} is not in .env.example. Add it there first.`);
  if (variable.kind !== 'not secret') throw new UserError(`${name} is a secret. Only the user writes it.`);
  assertSafeToWrite(dir);

  const matches = (readEnv(dir)?.variables ?? []).filter((item) => item.name === name);
  if (matches.length === 0) throw new UserError(`${name} is not in .env. Run sync first.`);
  if (matches.length > 1) throw new UserError(`${name} is repeated in .env. The user must delete one.`);
  if (matches[0].state !== 'empty') throw new UserError(`${name} already has a value. The user changes it.`);
  if (/["'`\\]/.test(value)) throw new UserError('The value has quotes or a backslash. The user writes it.');

  if (!dryRun) {
    const path = join(dir, '.env');
    const text = readFileSync(path, 'utf8');
    const eol = text.includes('\r\n') ? '\r\n' : '\n';
    const lines = text.split(/\r?\n/);
    lines[matches[0].line - 1] = `${name}=${/[\s#$]/.test(value) ? `'${value}'` : value}`;
    writeFileSync(path, lines.join(eol));
  }
  console.log(`${dryRun ? 'Would fill' : 'Filled'}: ${name}, line ${matches[0].line}`);
  return 0;
}

function present(names) {
  if (names.length === 0) throw new UserError('Use: present <NAME>...');
  const rows = names.map((name) => [name, stateOf(process.env[name] ?? '')]);
  printTable([['Variable', 'State'], ...rows]);
  return rows.every(([, state]) => state === 'filled') ? 0 : 1;
}

function printTable(rows) {
  const widths = rows[0].map((_, column) => Math.max(...rows.map((row) => row[column].length)));
  for (const row of rows) console.log(row.map((cell, column) => cell.padEnd(widths[column])).join('  ').trimEnd());
}

// --- Start -----------------------------------------------------------------------

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      dir: { type: 'string', default: '.' },
      'dry-run': { type: 'boolean', default: false },
      help: { type: 'boolean', default: false },
    },
  });
  const [command, ...args] = positionals;
  if (values.help || !command) {
    console.log(HELP);
    return values.help ? 0 : 2;
  }
  const dir = resolve(values.dir);
  const dryRun = values['dry-run'];
  if (dryRun && !['sync', 'set'].includes(command)) throw new UserError('--dry-run only works with sync and set.');
  if (['check', 'sync'].includes(command) && args.length > 0) throw new UserError(`${command} does not take names.`);
  switch (command) {
    case 'check': return check(dir);
    case 'sync': return sync(dir, dryRun);
    case 'set': return set(dir, args, dryRun);
    case 'present': return present(args);
    default: throw new UserError('Unknown command. Use --help.');
  }
}

try {
  process.exitCode = main();
} catch (error) {
  // Only known messages are shown, because others could include a part of the file.
  const isKnown = error instanceof UserError || error.code?.startsWith('ERR_PARSE_ARGS');
  console.error(isKnown ? error.message : `Unexpected error: ${error.code ?? error.name}`);
  process.exitCode = 2;
}
