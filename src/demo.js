// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../bin/cixp.js', import.meta.url));

export async function demo() {
  const root = mkdtempSync(join(tmpdir(), 'cixp-demo-'));
  const peers = new Map();

  function run(name, command, ...args) {
    const output = execFileSync(process.execPath,
      [cli, command, '--dir', join(root, name), ...args],
      { timeout: 10000, stdio: ['ignore', 'pipe', 'pipe'] });
    return JSON.parse(output);
  }

  async function start(name) {
    const child = spawn(process.execPath,
      [cli, 'serve', '--dir', join(root, name), '--port', '0'],
      { stdio: ['ignore', 'pipe', 'pipe'] });
    peers.set(name, child);
    child.stderr.resume();
    const lines = createInterface({ input: child.stdout });
    const timer = setTimeout(() => child.kill(), 10000);
    try {
      for await (const line of lines) return JSON.parse(line);
      throw Error('Could not start node ' + name);
    } finally {
      clearTimeout(timer);
    }
  }

  async function stop(name) {
    const child = peers.get(name);
    if (child.exitCode === null && child.signalCode === null) {
      const exit = once(child, 'exit');
      child.kill();
      await exit;
    }
    peers.delete(name);
  }

  function pull(name, peer) {
    return run(name, 'sync', '--port', String(peer.port)).imported;
  }

  try {
    const a = await start('A');
    const b = await start('B');
    const c = await start('C');
    assert.equal(new Set([a.author, b.author, c.author]).size, 3);
    const original = run('A', 'publish', '--case', 'reads', '--share');
    assert.equal(original.body.evidence.staleReads, 0);
    assert.equal(pull('B', a), 1);
    assert.equal(pull('B', a), 0);
    console.log('A → B   8 reads, 1 origin request, 0 stale. Signed replica stored once.');

    await stop('A');
    assert.deepEqual(run('C', 'recall'), []);
    assert.equal(pull('C', b), 1);
    assert.deepEqual(run('C', 'recall')[0].unit, original);
    console.log('B → C   Author offline. Independent replica verified.');

    for (const scenario of ['writes', 'invalidated']) {
      const result = run('C', 'publish', '--case', scenario, '--target', original.id, '--share');
      assert.equal(result.body.evidence.staleReads, scenario === 'writes' ? 4 : 0);
    }
    assert.equal(pull('B', c), 2);
    console.log('C → B   Write without invalidation: 4 stale reads. With invalidation: 0.');

    const restarted = await start('A');
    assert.equal(restarted.author, a.author);
    assert.equal(pull('A', b), 2);
    run('A', 'retract', '--id', original.id, '--share');
    assert.equal(pull('B', restarted), 1);
    assert.equal(pull('C', b), 1);
    const history = run('C', 'recall', '--id', original.id);
    assert.equal(history.length, 4);
    assert.equal(history.find(entry => entry.unit.id === original.id).withdrawn, true);
    console.log('A → B → C   Author restarted. Retraction verified. All 4 records preserved.');
    return { authors: [a.author, b.author, c.author], history };
  } finally {
    await Promise.all([...peers.keys()].map(stop));
    rmSync(root, { recursive: true, force: true });
  }
}
