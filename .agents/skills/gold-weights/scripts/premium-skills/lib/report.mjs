// Short messages, because the agent reads all of them.

import { ACTION } from '../../../../toolkit-update/scripts/update-toolkit/lib/plan.mjs';
import { LIST_FILE } from './gold-weights.mjs';
import { STATE } from './plan.mjs';

const TITLES = {
  [STATE.ADD]: 'New',
  [STATE.UPDATE]: 'Updated',
  [STATE.CHANGED]: 'Not replaced, needs a decision: you changed this premium skill',
  [STATE.OWN]: 'Not added, needs a decision: you already have your own skill with this name',
  [STATE.LINK]: 'Not changed, please review: its folder is a link',
  [STATE.DELETED]: 'Not added: you deleted it before',
};
const NEEDS_DECISION = [STATE.CHANGED, STATE.OWN, STATE.LINK];

/** A skill that the user changed needs a decision only if there is something new for it. */
const isPending = ({ state, isBehind = true }) => NEEDS_DECISION.includes(state) && isBehind;

function printSkills(skills) {
  for (const [state, title] of Object.entries(TITLES)) {
    const selected = skills.filter((skill) => skill.state === state && skill.isBehind !== false);
    if (selected.length === 0) continue;
    console.log(`\n${title}`);
    for (const { name, write, differences = [] } of selected) {
      console.log(`  ${name}${write.length > 0 ? ` (${write.length} files)` : ''}`);
      for (const { path, text } of differences) console.log(`\n  What you changed in ${path}:\n${text}`);
    }
  }
  const same = skills.filter(({ state, isBehind }) => state === STATE.CHANGED && !isBehind);
  if (same.length > 0) console.log(`\nWith your changes, and nothing new for them: ${same.map(({ name }) => name).join(', ')}`);
}

export function printPlan({ from, to, news, skills, items, isListChanged, retired }) {
  console.log(`Installed: ${from ?? 'none'}\nLatest: ${to}`);
  if (news.length > 0) console.log(`\nWhat is new\n\n${news.join('\n\n')}`);
  printSkills(skills);
  if (items.length > 0) {
    const count = (action) => items.filter((item) => item.action === action).length;
    console.log(`\nFiles: ${count(ACTION.ADD)} new, ${count(ACTION.REPLACE)} replaced. ${LIST_FILE} is the list of versions and skills.`);
  }
  if (isListChanged && items.some(({ path }) => path === LIST_FILE)) console.log(`\n${LIST_FILE} has changes of the user, and it will be replaced. It is not a place for own rules.`);
  if (retired.length > 0) console.log(`\nThe new version does not use them. They stay, unless the user says that you can delete them:\n  ${retired.join('\n  ')}`);
  if (items.length === 0 && !skills.some(isPending)) console.log('\nGold Weights is up to date.');
  console.log('\nNo file was changed.');
}

export function printResult({ items, skills }) {
  const pending = skills.filter(isPending);
  if (pending.length > 0) console.log(`Not changed, needs a decision: ${pending.map(({ name }) => name).join(', ')}`);
  console.log(items.length > 0 ? `${items.length} files are written, without a commit. Run verify.` : 'There was nothing to write.');
  return pending.length > 0 ? 1 : 0;
}
