// Writes a plan. Everything was calculated before, so nothing is decided here.

import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ACTION } from './plan.mjs';

export function applyPlan(project, { items }) {
  try {
    for (const { path, action, content } of items) {
      const target = join(project.dir, path);
      if (action === ACTION.DELETE) {
        rmSync(target);
      } else if (content !== undefined) {
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, content);
      }
    }
  } catch (error) {
    throw new Error(`It stopped in the middle, so some files are new and others are not. The last commit has everything as it was. ${error.message}`);
  }
}
