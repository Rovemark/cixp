// SPDX-License-Identifier: Apache-2.0
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Store, experiment, serve, sync, verifyUnit } from '../src/index.js';
import { demo } from '../src/demo.js';

function directory(t) {
  const dir = mkdtempSync(join(tmpdir(), 'cixp-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function lab(t) {
  const dir = mkdtempSync(join(tmpdir(), 'cixp-store-'));
  const store = new Store(dir);
  t.after(() => {
    store.close();
    rmSync(dir, { recursive: true, force: true });
  });
  return store;
}

const share = { share: true };

test('freshness and origin reads are measured separately', () => {
  assert.deepEqual(experiment('reads'), { baselineReads: 8, originReads: 1, staleReads: 0 });
  assert.deepEqual(experiment('writes'), { baselineReads: 8, originReads: 1, staleReads: 4 });
  assert.deepEqual(experiment('invalidated'), { baselineReads: 8, originReads: 2, staleReads: 0 });
});

test('closed vocabulary, explicit publication, no extra fields', t => {
  const store = lab(t);
  assert.throws(() => store.publish('reads'), /share/);
  assert.throws(() => store.publish('reads', { share: 'true' }), /share/);
  assert.throws(() => store.publish('PRIVATE_SENTINEL', share));
  assert.deepEqual(store.snapshot(), []);
  const valid = store.publish('reads', share);
  assert.throws(() => verifyUnit({ ...valid, note: 'PRIVATE_SENTINEL' }));
  assert.throws(() => verifyUnit({ ...valid, body: { ...valid.body, prompt: 'PRIVATE_SENTINEL' } }));
});

test('identity and immutable history survive reopen and duplicate publication', t => {
  const dir = directory(t);
  const first = new Store(dir);
  const original = first.publish('reads', share);
  first.close();
  const next = new Store(dir);
  try {
    assert.equal(next.author, original.body.author);
    assert.deepEqual(next.publish('reads', share), original);
    assert.equal(next.snapshot().length, 1);
  } finally {
    next.close();
  }
});

test('reject tampering and preserve atomic imports', t => {
  const source = lab(t);
  const replica = lab(t);
  const good = source.publish('reads', share);
  const other = source.publish('writes', share);
  for (const bad of [
    { ...good, signature: other.signature },
    { ...good, id: other.id },
    { ...good, body: { ...good.body, evidence: other.body.evidence } }
  ]) {
    assert.throws(() => replica.merge([other, bad]));
    assert.deepEqual(replica.snapshot(), []);
  }
  assert.throws(() => replica.merge(Array(257).fill(good)), /batch/);
});

test('out-of-order relations, unknown targets and author-only withdrawal', t => {
  const a = lab(t);
  const b = lab(t);
  const original = a.publish('reads', share);
  const options = { ...share, target: original.id };
  const evaluation = a.publish('writes', options);
  assert.throws(() => b.merge([evaluation]), /target/);
  assert.equal(b.merge([evaluation, original]).imported, 2);
  assert.throws(() => b.publish(null, options), /author/);
  const withdrawal = a.publish(null, options);
  b.merge([withdrawal]);
  assert.equal(b.merge([original]).imported, 0);
  assert.equal(b.recall(original.id).find(entry => entry.unit.id === original.id).withdrawn, true);
});

test('peer exposes a read-only snapshot and no private key', async t => {
  const a = lab(t);
  const b = lab(t);
  a.publish('reads', share);
  const server = await serve(a);
  try {
    const port = server.address().port;
    assert.equal(server.address().address, '127.0.0.1');
    const url = 'http://127.0.0.1:' + port + '/v1/units';
    assert.equal((await fetch(url, { method: 'POST' })).status, 404);
    assert.equal((await fetch(url + '?private=test')).status, 404);
    assert.doesNotMatch(await (await fetch(url)).text(), /PRIVATE KEY/);
    assert.equal((await sync(b, port)).imported, 1);
    assert.equal((await sync(b, port)).imported, 0);
    await assert.rejects(sync(b, -1), /port/);
  } finally {
    server.close();
  }
});

test('three independent CLI peers, offline fetch and signed panel report', { timeout: 60000 }, async () => {
  const { authors, history } = await demo();
  assert.equal(new Set(authors).size, 3);
  assert.equal(history.length, 4);
  assert.equal(history.filter(entry => entry.withdrawn).length, 1);
  for (const { unit } of history) {
    assert.ok(authors.includes(unit.body.author));
    verifyUnit(unit);
  }
});
