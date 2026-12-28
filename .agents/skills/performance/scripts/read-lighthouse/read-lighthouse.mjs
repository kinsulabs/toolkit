#!/usr/bin/env node
// Summarizes Lighthouse reports, because the complete JSON is too long to read. Usage: README.md in this folder, or --help.

import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

const HELP = `Usage: node read-lighthouse.mjs <report.json> [<report.json>...]

Shows the measurements, the errors, and what can improve. With several reports of the same page, it uses the one with the
median score. It only reads.

Options:
  --help            Show this help

Exit codes: 0 read, 1 a report cannot be used, 2 wrong use`;

const METRICS = {
  'largest-contentful-paint': 'The main content is seen (LCP)',
  'first-contentful-paint': 'Something is seen (FCP)',
  'total-blocking-time': 'The page is blocked (TBT)',
  'cumulative-layout-shift': 'The page jumps (CLS)',
  'speed-index': 'Speed Index',
};
const MAX_IMPROVEMENTS = 8;
const MAX_FILES = 3;

class UsageError extends Error {}

/** An address can have private values after the "?". */
const withoutQuery = (address) => String(address).split(/[?#]/)[0];
const rating = (score) => (score >= 0.9 ? 'good' : score >= 0.5 ? 'can improve' : 'bad');

function read(path) {
  let report;
  try {
    report = JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
  } catch (error) {
    throw new Error(`${path}: ${error.code === 'ENOENT' ? 'the file does not exist' : 'it is not a valid JSON file'}`);
  }
  const score = report.categories?.performance?.score;
  if (report.runtimeError) throw new Error(`${path}: Lighthouse failed: ${report.runtimeError.code}`);
  if (typeof score !== 'number') throw new Error(`${path}: it is not a Lighthouse report with "Performance"`);
  return { path, score, page: withoutQuery(report.finalDisplayedUrl ?? report.finalUrl), report };
}

/** What Lighthouse thinks that each correction would gain, the largest first. */
function findImprovements({ audits }) {
  return Object.values(audits)
    .filter((audit) => !(audit.id in METRICS) && audit.score !== null && audit.score < 0.9)
    .map((audit) => ({
      audit,
      ms: Math.max(audit.details?.overallSavingsMs ?? 0, ...Object.values(pickTimes(audit.metricSavings))),
      bytes: audit.details?.overallSavingsBytes ?? 0,
    }))
    .filter(({ ms, bytes }) => ms > 0 || bytes > 0)
    .sort((a, b) => b.ms - a.ms || b.bytes - a.bytes)
    .slice(0, MAX_IMPROVEMENTS);
}

/** CLS is not a time. */
function pickTimes({ CLS: _, ...times } = {}) {
  return times;
}

function findFiles({ details }) {
  const addresses = (details?.items ?? []).map((item) => item.url).filter((url) => typeof url === 'string');
  return [...new Set(addresses.map(withoutQuery))].slice(0, MAX_FILES);
}

function show({ score, page, report }) {
  console.log(`Page:   ${page}`);
  console.log(`Report: ${report.fetchTime}, Lighthouse ${report.lighthouseVersion}, ${report.configSettings?.formFactor}`);
  for (const warning of report.runWarnings ?? []) console.log(`WARNING: ${warning}`);
  console.log(`\nPerformance: ${Math.round(score * 100)} of 100, ${rating(score)}`);
  for (const [id, name] of Object.entries(METRICS)) {
    const audit = report.audits[id];
    if (audit?.displayValue) console.log(`- ${name}: ${audit.displayValue}, ${rating(audit.score)}`);
  }

  const improvements = findImprovements(report);
  console.log(improvements.length > 0 ? '\nWhat can improve. The gain is an estimate:' : '\nNothing important to improve.');
  for (const { audit, ms, bytes } of improvements) {
    const gain = [ms > 0 && `${Math.round(ms)} ms`, bytes > 0 && `${Math.round(bytes / 1024)} KB`].filter(Boolean).join(', ');
    console.log(`- ${audit.title} (${audit.id}): ${gain}`);
    for (const file of findFiles(audit)) console.log(`    ${file}`);
  }
}

function main() {
  let parsed;
  try {
    parsed = parseArgs({ allowPositionals: true, options: { help: { type: 'boolean' } } });
  } catch (error) {
    throw new UsageError(error.message);
  }
  if (parsed.values.help) return console.log(HELP);
  if (parsed.positionals.length === 0) throw new UsageError('Write at least one file');

  const reports = parsed.positionals.map(read).sort((a, b) => a.score - b.score);
  if (new Set(reports.map(({ page }) => page)).size > 1) throw new Error('The reports are of different pages');
  if (reports.length > 1) {
    console.log(`${reports.length} reports, scores: ${reports.map(({ score }) => Math.round(score * 100)).join(', ')}\n`);
  }
  show(reports[Math.floor((reports.length - 1) / 2)]);
}

try {
  main();
} catch (error) {
  console.error(`Error: ${error.message}`);
  if (error instanceof UsageError) console.error(`\n${HELP}`);
  process.exitCode = error instanceof UsageError ? 2 : 1;
}
