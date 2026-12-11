// TEMPORARY (undedupe probe 3/3): puts the base lockfile's `unrs-resolver` stanza back into the agent's
// lockfile so `yarn dedupe` has work to do, which stales an allowScripts path the way run
// 48693432923 did. Delete this file with the workflow step and input (1/3 and 2/3) once the
// repair after dedupe has been seen working.
import fs from 'node:fs';

const [basePath, lockPath] = process.argv.slice(2);
const stanza = /^"unrs-resolver@[^\n]*":\n(?: {2}[^\n]*\n)+/mu;

const base = fs.readFileSync(basePath, 'utf8').replace(/\r\n/gu, '\n');
const lock = fs.readFileSync(lockPath, 'utf8').replace(/\r\n/gu, '\n');
const baseStanza = stanza.exec(base)?.[0];
const lockStanza = stanza.exec(lock)?.[0];
if (!baseStanza || !lockStanza) {
  throw new Error('unrs-resolver stanza not found in the base or current lockfile');
}
if (baseStanza === lockStanza) {
  throw new Error('the lockfile already has the base unrs-resolver stanza; nothing to undo');
}
fs.writeFileSync(lockPath, lock.replace(lockStanza, baseStanza));
console.log('restored the base unrs-resolver stanza');
