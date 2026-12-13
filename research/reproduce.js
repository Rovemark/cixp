// SPDX-License-Identifier: Apache-2.0
// Deterministic enumeration and live loopback controls for the CIXP whitepaper.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Store, experiment, serve, sync } from '../src/index.js';

function replay(mask, policy) {
  let version = 1;
  let copy;
  let originReads = 0;
  let staleReads = 0;
  for (let i = 0; i < 8; i++) {
    const write = i > 0 && (mask & (1 << (i - 1)));
    if (write) {
      version++;
      if (policy === 'invalidate') copy = undefined;
    }
    if (copy === undefined || policy === 'direct') {
      copy = version;
      originReads++;
    }
    if (copy !== version) staleReads++;
  }
  return { baselineReads: 8, originReads, staleReads };
}

function enumerate() {
  assert.deepEqual(replay(0, 'retain'), experiment('reads'));
  assert.deepEqual(replay(8, 'retain'), experiment('writes'));
  assert.deepEqual(replay(8, 'invalidate'), experiment('invalidated'));
  return ['direct', 'retain', 'invalidate'].map(policy => {
    let originReads = 0;
    let staleReads = 0;
    let correctTraces = 0;
    for (let mask = 0; mask < 128; mask++) {
      const row = replay(mask, policy);
      originReads += row.originReads;
      staleReads += row.staleReads;
      if (row.staleReads === 0) correctTraces++;
    }
    return { policy, originReads, staleReads, correctTraces };
  });
}

async function withPeer(store, work) {
  const server = await serve(store);
  try {
    return await work(server.address().port);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

async function trial(replicate, forwardRetraction) {
  const root = mkdtempSync(join(tmpdir(), 'cixp-control-'));
  const stores = [];
  try {
    for (const name of ['author', 'keeper', 'reader']) stores.push(new Store(join(root, name)));
    const [author, keeper, reader] = stores;
    const original = author.publish('reads', { share: true });
    if (replicate) await withPeer(author, port => sync(keeper, port));
    // The reader can reach only the keeper, including after the withdrawal.
    await withPeer(keeper, port => sync(reader, port));
    const before = reader.recall(original.id);
    assert.equal(before.length, Number(replicate));
    author.publish(null, { share: true, target: original.id });
    if (forwardRetraction) await withPeer(author, port => sync(keeper, port));
    await withPeer(keeper, port => sync(reader, port));
    const record = reader.recall(original.id).find(entry => entry.unit.id === original.id);
    assert.equal(Boolean(record), replicate || forwardRetraction);
    assert.equal(record?.withdrawn ?? false, forwardRetraction);
    return {
      replicate, forwardRetraction, availableBefore: Boolean(before.length),
      finalView: !record ? 'absent' : record.withdrawn ? 'withdrawn' : 'active'
    };
  } finally {
    for (const store of stores) store.close();
    rmSync(root, { recursive: true, force: true });
  }
}

const controls = [];
for (const replicate of [false, true]) {
  for (const forward of [false, true]) controls.push(await trial(replicate, forward));
}
console.log(JSON.stringify({ traces: 128, readsPerTrace: 8, policies: enumerate(), controls }, null, 2));
