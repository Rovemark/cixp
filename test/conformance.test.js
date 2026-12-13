// SPDX-License-Identifier: Apache-2.0
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verifyUnit } from '../src/index.js';
import { validateGraph } from '../src/store.js';

const suite = JSON.parse(readFileSync(new URL('../spec/conformance/profile-1.json', import.meta.url), 'utf8'));
const envelopeOf = (unit) => unit.envelope ?? JSON.parse(unit.json);

test('the reference reader reaches every outcome in the profile 1 conformance suite', () => {
  for (const unit of suite.units) {
    const envelope = envelopeOf(unit);
    if (unit.valid) assert.equal(verifyUnit(envelope).id, unit.id, unit.name);
    else assert.throws(() => verifyUnit(envelope), undefined, unit.name);
  }
  const byName = new Map(suite.units.map((unit) => [unit.name, envelopeOf(unit)]));
  for (const batch of suite.batches) {
    const all = [...batch.state, ...batch.incoming].map((name) => byName.get(name));
    const run = () => { all.forEach(verifyUnit); validateGraph(all); };
    if (batch.valid) run();
    else assert.throws(run, undefined, batch.name);
  }
});
