// SPDX-License-Identifier: Apache-2.0
import { createHash, createPublicKey, sign, verify } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';

export const protocol = 'cixp/cache-lab/1';
export const cases = ['reads', 'writes', 'invalidated'];
const domain = Buffer.from(protocol + '\0');
const idPattern = /^[0-9a-f]{64}$/;

export function checkId(id) {
  if (typeof id !== 'string' || !idPattern.test(id)) throw Error('Invalid unit ID');
}

// Compare a cache to the authoritative value at every read, including after a write.
export function experiment(scenario) {
  if (!cases.includes(scenario)) throw Error('Expected reads, writes or invalidated');
  let origin = 1;
  let cached;
  let originReads = 0;
  let staleReads = 0;
  for (let read = 0; read < 8; read++) {
    if (read === 4 && scenario !== 'reads') {
      origin++;
      if (scenario === 'invalidated') cached = undefined;
    }
    if (cached === undefined) {
      cached = origin;
      originReads++;
    }
    if (cached !== origin) staleReads++;
  }
  return { baselineReads: 8, originReads, staleReads };
}

// Fixed field order and closed input vocabulary. Never sign caller-supplied free text.
function makeBody(author, scenario, target) {
  if (target !== null) checkId(target);
  if (scenario === null && target === null) throw Error('Retraction requires a target');
  let kind = target === null ? 'experience' : 'evaluation';
  if (scenario === null) kind = 'retraction';
  const evidence = scenario === null ? null : experiment(scenario);
  return { protocol, kind, author, target, scenario, evidence };
}

function encode(body) {
  const bytes = Buffer.concat([domain, Buffer.from(JSON.stringify(body))]);
  return { bytes, id: createHash('sha256').update(bytes).digest('hex') };
}

export function issue(key, scenario, target) {
  const body = makeBody(createPublicKey(key).export({ format: 'jwk' }).x, scenario, target);
  const { bytes, id } = encode(body);
  return { id, body, signature: sign(null, bytes, key).toString('base64url') };
}

export function verifyUnit(unit) {
  const { id, body, signature } = unit;
  checkId(id);
  if (typeof body?.author !== 'string' || !/^[\w-]{43}$/.test(body.author) ||
      typeof signature !== 'string' || !/^[\w-]{86}$/.test(signature)) {
    throw Error('Invalid unit encoding');
  }
  const expected = makeBody(body.author, body.scenario, body.target);
  const encoded = encode(expected);
  if (id !== encoded.id || !isDeepStrictEqual(unit, { id, body: expected, signature })) {
    throw Error('Unit schema, evidence or digest mismatch');
  }
  const key = createPublicKey({ format: 'jwk', key: { kty: 'OKP', crv: 'Ed25519', x: body.author } });
  if (key.export({ format: 'jwk' }).x !== body.author) throw Error('Invalid author');
  const proof = Buffer.from(signature, 'base64url');
  if (proof.toString('base64url') !== signature || !verify(null, encoded.bytes, key, proof)) {
    throw Error('Invalid signature');
  }
  return unit;
}
