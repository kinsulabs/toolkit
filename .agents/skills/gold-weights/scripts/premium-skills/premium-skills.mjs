#!/usr/bin/env node
// Adds the skills of Gold Weights to a project that uses the toolkit, and updates them later.
// Rules: ../../SKILL.md. Usage: README.md in this folder, or --help.

import { parseArgs } from 'node:util';
import { applyPlan } from '../../../toolkit-update/scripts/update-toolkit/lib/apply.mjs';
import { assertNoPendingChanges, assertWorkBranch, openProject } from '../../../toolkit-update/scripts/update-toolkit/lib/repositories.mjs';
import { UserError } from '../../../toolkit-update/scripts/update-toolkit/lib/user-error.mjs';
import { findProblems } from '../../../toolkit-update/scripts/update-toolkit/lib/verify.mjs';
import { downloadGoldWeights } from './lib/access.mjs';
import { assertToolkitVersion, forgetDownload, openGoldWeights } from './lib/gold-weights.mjs';
import { createPlan } from './lib/plan.mjs';
import { printPlan, printResult } from './lib/report.mjs';
import { assertNotPublic } from './lib/visibility.mjs';

const HELP = `Usage: node .agents/skills/gold-weights/scripts/premium-skills/premium-skills.mjs <command> [options]

Run it from the root of the project.

Commands:
  check       Look at the access, download the premium skills inside Git, and show what would
              change. It changes no file
  apply       Write the files that the last check showed. It needs a work branch and no changes
              without a commit
  verify      After apply and before the commit, check that the result is complete

Options:
  --private           The user confirmed that the project is private. Only for when check cannot know it
  --replace <skill>   Use the official version of a premium skill that the user changed or deleted.
                      It can be repeated. Give the same ones to check, apply, and verify
  --help              Show this help

Exit codes: 0 ready, 1 something needs a decision or a correction, 2 it stopped and wrote nothing.
If apply fails in the middle, it says so, and the last commit still has everything.`;

function readArguments() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: 'boolean', default: false },
      private: { type: 'boolean', default: false },
      replace: { type: 'string', multiple: true, default: [] },
    },
  });
  return { ...values, command: positionals[0], extra: positionals.slice(1) };
}

async function check(project, options) {
  assertNoPendingChanges(project);
  await assertNotPublic(project, { isConfirmedPrivate: options.private });
  downloadGoldWeights(project);
  const goldWeights = openGoldWeights(project);
  assertToolkitVersion(project, goldWeights.neededToolkit);
  printPlan(createPlan(project, goldWeights, options.replace));
  return 0;
}

function apply(project, options) {
  assertWorkBranch(project);
  assertNoPendingChanges(project);
  const plan = createPlan(project, openGoldWeights(project), options.replace);
  applyPlan(project, plan);
  return printResult(plan);
}

function verify(project, options) {
  const plan = createPlan(project, openGoldWeights(project), options.replace);
  const problems = findProblems(project, plan.items);
  if (problems.length > 0) {
    console.log(`Review:\n- ${problems.join('\n- ')}`);
    return 1;
  }
  forgetDownload(project);
  console.log(`Everything is correct. Gold Weights is in version ${plan.to}.`);
  return 0;
}

const COMMANDS = { check, apply, verify };

async function main() {
  const options = readArguments();
  if (options.help || !options.command) {
    console.log(HELP);
    return options.help ? 0 : 2;
  }
  if (options.extra.length > 0) throw new UserError(`${options.command} does not take more words. Use --help.`);
  if (!Object.hasOwn(COMMANDS, options.command)) throw new UserError('Unknown command. Use --help.');
  const project = openProject(process.cwd());
  assertToolkitVersion(project);
  return COMMANDS[options.command](project, options);
}

try {
  process.exitCode = await main();
} catch (error) {
  const isKnown = error instanceof UserError || error.code?.startsWith('ERR_PARSE_ARGS');
  console.error(isKnown ? error.message : `Unexpected error: ${error.stack}`);
  process.exitCode = 2;
}
