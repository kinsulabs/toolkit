// Stops when anyone can read the project, because the premium skills cannot be in a public place.

import { spawnSync } from 'node:child_process';
import { gitText } from '../../../../toolkit-update/scripts/update-toolkit/lib/repositories.mjs';
import { UserError } from '../../../../toolkit-update/scripts/update-toolkit/lib/user-error.mjs';

const WAIT = 15_000;
const VISIBILITY = { PUBLIC: 'public', NOT_PUBLIC: 'not public', UNKNOWN: 'unknown' };
/** These answer 401 or 404 to a visitor when the repository is private or does not exist. */
const KNOWN_HOSTS = ['github.com', 'gitlab.com', 'bitbucket.org'];
const OTHER_NAMES = { 'ssh.github.com': 'github.com', 'altssh.gitlab.com': 'gitlab.com', 'altssh.bitbucket.org': 'bitbucket.org' };

/** The computer behind a name of the SSH configuration, such as "github-work". */
function realHost(host) {
  if (host.includes('.')) return host;
  const { stdout } = spawnSync('ssh', ['-G', host], { encoding: 'utf8', timeout: WAIT });
  return stdout?.match(/^hostname (\S+)$/m)?.[1] ?? host;
}

/** { host, path } of the address of a remote, or null when it is a folder. It leaves out users and passwords. */
export function parseRemote(url) {
  const isWindowsPath = /^[a-z]:[\\/]/i.test(url);
  const match = url.match(/^(?:https?|ssh|git):\/\/(?:[^@/]+@)?([^/:]+)(?::\d+)?\/(.+)$/i)
    ?? (isWindowsPath ? null : url.match(/^(?:[^@/\\]+@)?([^/:\\]+):(?!\/\/)(.+)$/));
  if (!match) return null;
  const host = realHost(match[1].toLowerCase());
  return { host: OTHER_NAMES[host] ?? host, path: match[2].replace(/^\/+/, '').replace(/\/+$/, '').replace(/\.git$/, '') };
}

/** Asks for the repository as a visitor without an account. It never uses the session of the user. */
async function visibilityOf({ host, path }) {
  let response;
  try {
    response = await fetch(`https://${host}/${path}.git/info/refs?service=git-upload-pack`, { signal: AbortSignal.timeout(WAIT) });
    await response.body?.cancel();
  } catch {
    return VISIBILITY.UNKNOWN;
  }
  if (response.ok && response.headers.get('content-type')?.includes('git-upload-pack-advertisement')) return VISIBILITY.PUBLIC;
  return KNOWN_HOSTS.includes(host) && [401, 404].includes(response.status) ? VISIBILITY.NOT_PUBLIC : VISIBILITY.UNKNOWN;
}

export async function assertNotPublic(project, { isConfirmedPrivate }) {
  const urls = gitText(project.dir, 'remote', '-v').split('\n').map((line) => line.match(/\t(.+) \(\w+\)/)?.[1]).filter(Boolean);
  const remotes = new Map(urls.map(parseRemote).filter(Boolean).map((remote) => [`${remote.host}/${remote.path}`, remote]));
  const found = await Promise.all([...remotes].map(async ([name, remote]) => ({ name, visibility: await visibilityOf(remote) })));
  const namesWith = (wanted) => found.filter(({ visibility }) => visibility === wanted).map(({ name }) => name).join(', ');

  const open = namesWith(VISIBILITY.PUBLIC);
  if (open) {
    throw new UserError(`Nothing was changed. This project is public: ${open}. The license of Gold Weights does not allow its skills in a public repository. Make it private first, or use another project.`);
  }
  const unknown = namesWith(VISIBILITY.UNKNOWN);
  if (unknown && !isConfirmedPrivate) {
    throw new UserError(`Nothing was changed. I could not know if this project is public or private: ${unknown}. Ask the user. If they say that it is private, repeat the command with --private.`);
  }
}
