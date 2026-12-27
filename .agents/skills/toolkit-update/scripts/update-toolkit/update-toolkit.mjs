#!/usr/bin/env node
// Updates the toolkit files of a project without touching what belongs to the user.
// Rules: ../../SKILL.md. Usage: README.md in this folder, or --help.

import { parseArgs } from 'node:util';
import { openProject, openToolkit, assertReadyToWrite } from './lib/repositories.mjs';
import { createPlan } from './lib/plan.mjs';
import { applyPlan } from './lib/apply.mjs';
import { printPlan, printResult } from './lib/report.mjs';
import { verifyPlan } from './lib/verify.mjs';
import { UserError } from './lib/user-error.mjs';

const HELP = `Usage: node <copy>/.agents/skills/toolkit-update/scripts/update-toolkit/update-toolkit.mjs <command>

Run it from the root of the project. <copy> is the folder with the new toolkit, such as
.worktrees/toolkit. The skill explains how to get it.

Commands:
  check       Show what is new and what would change. It changes nothing
  apply       Change the files. It needs a work branch and no changes without a commit
  verify      After apply and before the commit, check that the result is complete

Options:
  --help      Show this help

Exit codes: 0 ready, 1 something needs a decision or a correction, 2 it stopped and wrote nothing.
If apply fails in the middle, it says so, and the last commit still has everything.`;

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { help: { type: 'boolean', default: false } },
  });
  const [command, ...rest] = positionals;
  if (values.help || !command) {
    console.log(HELP);
    return values.help ? 0 : 2;
  }
  if (rest.length > 0) throw new UserError(`${command} does not take more words. Use --help.`);
  if (!['check', 'apply', 'verify'].includes(command)) throw new UserError('Unknown command. Use --help.');

  const project = openProject(process.cwd());
  const toolkit = openToolkit(import.meta.dirname, project);
  if (command === 'apply') assertReadyToWrite(project, toolkit);

  const plan = createPlan(project, toolkit);
  if (command === 'check') {
    printPlan(plan);
    return 0;
  }
  if (command === 'apply') {
    applyPlan(project, plan);
    return printResult(plan);
  }
  return verifyPlan(project, plan);
}

try {
  process.exitCode = main();
} catch (error) {
  const isKnown = error instanceof UserError || error.code?.startsWith('ERR_PARSE_ARGS');
  console.error(isKnown ? error.message : `Unexpected error: ${error.stack}`);
  process.exitCode = 2;
}
