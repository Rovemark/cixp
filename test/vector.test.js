// SPDX-License-Identifier: Apache-2.0
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verifyUnit } from '../src/index.js';

test('public profile 1 vector verifies across property order and rejects mutations', () => {
  const unit = JSON.parse(readFileSync(new URL('../spec/experience.json', import.meta.url), 'utf8'));
  assert.equal(verifyUnit(unit).id, '6e37c70ab6e9ebf3173763092d43fb15bdfe5cc7347ac958e30d8d1ea119f360');
  const body = Object.fromEntries(Object.entries(unit.body).reverse());
  assert.equal(verifyUnit({ ...unit, body }).id, unit.id);
  assert.throws(() => verifyUnit({ ...unit, signature: 'A' + unit.signature.slice(1) }), /signature/);
  body.evidence = { ...body.evidence, staleReads: 1 };
  assert.throws(() => verifyUnit({ ...unit, body }), /evidence/);
});
