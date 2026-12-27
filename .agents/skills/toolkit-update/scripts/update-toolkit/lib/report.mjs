// Short messages, because the agent reads all of them.

import { ACTION } from './plan.mjs';

const TITLES = {
  [ACTION.REPLACE]: 'Replaced: you did not change them',
  [ACTION.ADD]: 'New',
  [ACTION.COMBINE]: 'Combined: your changes and the new ones',
  [ACTION.CONFLICT]: 'Needs a decision: you and the toolkit changed the same part',
  [ACTION.DELETE]: 'Deleted: the toolkit does not use them anymore, and you did not change them',
  [ACTION.REVIEW]: 'Not changed, please review',
  [ACTION.ABSENT]: 'Not added: you deleted them before',
};
const GROUPED = [ACTION.REPLACE, ACTION.ADD, ACTION.ABSENT];

/** "docs/skills/ (10)" instead of ten lines. Files at the root keep their name. */
function groupByFolder(items) {
  const groups = new Map();
  for (const { path } of items) {
    const parts = path.split('/');
    const name = parts.length === 1 ? path : `${parts.slice(0, parts[1] === 'skills' && parts.length > 3 ? 3 : -1).join('/')}/`;
    groups.set(name, (groups.get(name) ?? 0) + 1);
  }
  return [...groups].map(([name, count]) => (count > 1 ? `${name} (${count})` : name));
}

function printItems(items) {
  for (const [action, title] of Object.entries(TITLES)) {
    const selected = items.filter((item) => item.action === action);
    if (selected.length === 0) continue;
    console.log(`\n${title} (${selected.length})`);
    if (GROUPED.includes(action)) {
      console.log(`  ${groupByFolder(selected).join(', ')}`);
      continue;
    }
    for (const { path, note, details = [] } of selected) {
      console.log(`  ${path}${note ? `: ${note}` : ''}`);
      for (const detail of details) console.log(`    ${detail}`);
    }
  }
  const kept = items.filter(({ action }) => action === ACTION.KEEP);
  if (kept.length > 0) console.log(`\nYours, without changes (${kept.length})\n  ${kept.map(({ path }) => path).join(', ')}`);
}

const hasChanges = ({ items }) => items.some(({ action, content }) => action === ACTION.DELETE || content !== undefined);

export function printPlan(plan) {
  const { from, to, recognized, news, items } = plan;
  console.log(`Installed: ${from ?? 'a version from before 1.0.0'} (${recognized.matches} of ${recognized.total} files are equal to it)`);
  console.log(`Latest: ${to}`);
  if (!hasChanges(plan)) {
    console.log('\nThe toolkit is up to date.');
    return;
  }
  if (news.length > 0) console.log(`\nWhat is new\n\n${news.join('\n\n')}`);
  printItems(items);
  console.log('\nNothing was changed.');
}

export function printResult(plan) {
  if (!hasChanges(plan)) {
    console.log('The toolkit is up to date. Nothing was changed.');
    return 0;
  }
  printItems(plan.items.filter(({ action }) => ![ACTION.REPLACE, ACTION.ADD, ACTION.KEEP, ACTION.ABSENT].includes(action)));
  if (plan.needsInstall) console.log('\nThe dependencies changed. Install them to update the lockfile.');
  const needsDecision = plan.items.some(({ action }) => [ACTION.CONFLICT, ACTION.REVIEW].includes(action));
  console.log(`\nThe files are written, without a commit. ${needsDecision ? 'Solve what needs a decision, and then run verify.' : 'Run verify.'}`);
  return needsDecision ? 1 : 0;
}
