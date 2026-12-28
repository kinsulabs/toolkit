// Downloads Gold Weights with the session of GitHub that the user already has. It never asks for a
// token, reads it, shows it, or saves it: Git and GitHub CLI pass it between them.

import { spawnSync } from 'node:child_process';
import { DOWNLOAD_REF, REPOSITORY } from './gold-weights.mjs';
import { tryGitText } from '../../../../toolkit-update/scripts/update-toolkit/lib/repositories.mjs';
import { UserError } from '../../../../toolkit-update/scripts/update-toolkit/lib/user-error.mjs';

const CONTACT = 'legal@kinsulabs.co';
const INVITATIONS_PAGE = `https://github.com/${REPOSITORY}/invitations`;
const DOWNLOAD_WAIT = 180_000;
const QUESTION_WAIT = 20_000;

const HTTPS = `https://github.com/${REPOSITORY}.git`;
const ROUTES = [
  { name: 'SSH', url: `git@github.com:${REPOSITORY}.git`, options: [] },
  { name: 'HTTPS', url: HTTPS, options: [] },
  // The empty value removes the other helpers, so that Git uses the account of GitHub CLI.
  { name: 'GitHub CLI', url: HTTPS, options: ['-c', 'credential.helper=', '-c', 'credential.helper=!gh auth git-credential'] },
];

const RESULT = { OFFLINE: 'offline', NO_ACCESS: 'no access', NO_SESSION: 'no session', OTHER: 'other' };
/** In this order, because a blocked connection can also mention a number such as 403. */
const SIGNS = [
  [RESULT.OFFLINE, /could not resolve|timed? ?out|connection (?:refused|reset|closed)|failed to connect|couldn't connect|network is unreachable|no route to host|tunnel failed|returned error: (?:5\d\d|429)|internal server error|early eof|unexpected disconnect/i],
  [RESULT.NO_ACCESS, /repository (?:'[^']*' )?not found|returned error: 403|access denied|not granted|saml/i],
  [RESULT.NO_SESSION, /permission denied \(|could not read username|authentication failed|invalid username|terminal prompts disabled|host key verification failed|returned error: 401/i],
];

/** Nothing here can open a window or wait for an answer in the terminal. */
function quietEnvironment(sshCommand) {
  const env = { ...process.env, LC_ALL: 'C', GIT_TERMINAL_PROMPT: '0', GIT_ASKPASS: '', GCM_INTERACTIVE: 'never', GH_PROMPT_DISABLED: '1' };
  return sshCommand ? { ...env, GIT_SSH_COMMAND: sshCommand } : env;
}

/** The SSH command of the user, such as the one of Windows, without questions. */
function sshCommandOf(dir) {
  const own = process.env.GIT_SSH_COMMAND || tryGitText(dir, 'config', '--get', 'core.sshCommand');
  if (!own && process.env.GIT_SSH) return null;
  return `${own || 'ssh'} -o BatchMode=yes -o ConnectTimeout=10`;
}

/** An address can hold a password if the user wrote it in the Git configuration. */
const withoutPasswords = (text) => text.replace(/\/\/[^/@\s]+@/g, '//');

function tryRoute(dir, { name, url, options }, env) {
  const { status, stderr, error } = spawnSync('git', ['-C', dir, ...options, 'fetch', '--quiet', '--no-tags', '--no-recurse-submodules',
    '--no-write-fetch-head', url, `+refs/heads/main:${DOWNLOAD_REF}`], { encoding: 'utf8', env, timeout: DOWNLOAD_WAIT });
  if (status === 0) return null;
  if (error?.code === 'ETIMEDOUT') return { name, result: RESULT.OFFLINE, text: 'It took too long.' };
  const text = withoutPasswords((stderr || error?.message || '').trim());
  return { name, result: SIGNS.find(([, sign]) => sign.test(text))?.[0] ?? RESULT.OTHER, text };
}

function askGitHubCli(...args) {
  const { status, stdout } = spawnSync('gh', ['api', '--hostname', 'github.com', ...args], { encoding: 'utf8', env: quietEnvironment(null), timeout: QUESTION_WAIT });
  return status === 0 ? stdout.trim() : null;
}

function sshAccount(sshCommand) {
  if (!sshCommand) return null;
  const { stdout, stderr } = spawnSync(`${sshCommand} -T git@github.com`, { encoding: 'utf8', shell: true, timeout: QUESTION_WAIT });
  return `${stdout}${stderr}`.match(/^Hi ([\w-]+)!/m)?.[1] ?? null;
}

function findInvitation() {
  const text = askGitHubCli('user/repository_invitations?per_page=100');
  if (!text) return null;
  return JSON.parse(text).find(({ repository }) => repository?.full_name?.toLowerCase() === REPOSITORY.toLowerCase()) ?? null;
}

function noAccessMessage(failures, sshCommand) {
  const invitation = findInvitation();
  const cliAccount = askGitHubCli('user', '--jq', '.login');
  if (invitation && !invitation.expired) {
    return `The invitation to Gold Weights is not accepted yet. Open ${invitation.html_url ?? INVITATIONS_PAGE} with the account ${cliAccount}, accept it, and repeat this.`;
  }
  const isSshRefused = failures.some(({ name, result }) => name === 'SSH' && result === RESULT.NO_ACCESS);
  const accounts = [[isSshRefused ? sshAccount(sshCommand) : null, 'SSH'], [cliAccount, 'GitHub CLI']]
    .filter(([account]) => account).map(([account, name]) => `${account} (${name})`);
  return [
    `GitHub answered, but this account cannot read Gold Weights: ${accounts.join(', ') || 'I could not know its name'}.`,
    invitation ? 'The invitation expired, so a new one is needed.' : `If there is an invitation, it is here: ${INVITATIONS_PAGE}`,
    'If the purchase was made with another account of GitHub, sign in with that one.',
    `To ask for access, write to ${CONTACT} with the name of the account and the purchase.`,
  ].join('\n');
}

function messageFor(failures, sshCommand) {
  const has = (result) => failures.some((failure) => failure.result === result);
  if (has(RESULT.NO_ACCESS)) return noAccessMessage(failures, sshCommand);
  // Many networks block only SSH, so GitHub does not answer when HTTPS fails too.
  if (failures.some(({ name, result }) => name !== 'SSH' && result === RESULT.OFFLINE)) {
    return 'GitHub did not answer. This says nothing about the access to Gold Weights. Check the internet connection, and try again later.';
  }
  if (has(RESULT.OTHER)) return `Git could not download Gold Weights:\n${failures.map(({ name, text }) => `- ${name}: ${text}`).join('\n')}`;
  return 'There is no session of GitHub on this computer. The user can start one in their own terminal with "gh auth login", and then repeat this. Never ask for a token in the chat.';
}

/** Leaves the newest version inside Git, without changing any file of the project. */
export function downloadGoldWeights(project) {
  const sshCommand = sshCommandOf(project.dir);
  const env = quietEnvironment(sshCommand);
  const failures = [];
  for (const route of ROUTES) {
    const failure = tryRoute(project.dir, route, env);
    if (failure === null) return;
    failures.push(failure);
  }
  throw new UserError(`Nothing was changed or deleted. ${messageFor(failures, sshCommand)}`);
}
