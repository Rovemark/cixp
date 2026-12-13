#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Writes spec/conformance/profile-1.json: envelopes and batches with the outcome every reader of
// cixp/cache-lab/1 must reach. Keys come from fixed public seeds, so the output is reproducible.
// Usage: node scripts/conformance-vectors.js [--check]
import { createHash, createPrivateKey, createPublicKey, sign } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { issue, protocol, verifyUnit } from '../src/unit.js';
import { validateGraph } from '../src/store.js';

const outFile = new URL('../spec/conformance/profile-1.json', import.meta.url);
const L = 2n ** 252n + 27742317777372353535851937790883648493n;

function keyFrom(name) {
  const seed = createHash('sha256').update('cixp conformance key ' + name).digest();
  const der = Buffer.concat([Buffer.from('302e020100300506032b657004220420', 'hex'), seed]);
  return createPrivateKey({ key: der, format: 'der', type: 'pkcs8' });
}

const keys = { alice: keyFrom('alice'), bob: keyFrom('bob') };
const authorOf = (key) => createPublicKey(key).export({ format: 'jwk' }).x;
const clone = (value) => JSON.parse(JSON.stringify(value));
const signedBytes = (body) => Buffer.concat([Buffer.from(protocol + '\0'), Buffer.from(JSON.stringify(body))]);
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');

// Re-signs a body exactly as given, so a case isolates one rule instead of failing on the digest first.
function forge(body, key = keys.alice) {
  const bytes = signedBytes(body);
  return { id: digest(bytes), body, signature: sign(null, bytes, key).toString('base64url') };
}

const valid = {};
valid['alice-reads'] = issue(keys.alice, 'reads', null);
valid['alice-writes'] = issue(keys.alice, 'writes', null);
valid['alice-invalidated'] = issue(keys.alice, 'invalidated', null);
valid['bob-reads'] = issue(keys.bob, 'reads', null);
valid['bob-evaluates-alice-reads'] = issue(keys.bob, 'writes', valid['alice-reads'].id);
valid['alice-evaluates-own-reads'] = issue(keys.alice, 'invalidated', valid['alice-reads'].id);
valid['alice-retracts-reads'] = issue(keys.alice, null, valid['alice-reads'].id);
valid['bob-retracts-evaluation'] = issue(keys.bob, null, valid['bob-evaluates-alice-reads'].id);
// Valid one by one, rejected only by the relations of a batch.
valid['bob-evaluates-evaluation'] = issue(keys.bob, 'reads', valid['bob-evaluates-alice-reads'].id);
valid['bob-retracts-alice-reads'] = issue(keys.bob, null, valid['alice-reads'].id);
valid['bob-evaluates-retraction'] = issue(keys.bob, 'reads', valid['alice-retracts-reads'].id);
valid['alice-retracts-retraction'] = issue(keys.alice, null, valid['alice-retracts-reads'].id);
valid['bob-evaluates-unknown'] = issue(keys.bob, 'reads', digest(Buffer.from('not a unit')));
valid['reference-vector'] = JSON.parse(readFileSync(new URL('../spec/experience.json', import.meta.url), 'utf8'));

const base = valid['alice-reads'];
const units = [];
const accept = (name, rule, envelope) => units.push({ name, rule, envelope, valid: true });
const reject = (name, rule, envelope) => units.push({ name, rule, envelope, valid: false });

const descriptions = {
  'alice-reads': 'Experience for the reads scenario.',
  'alice-writes': 'Experience for the writes scenario.',
  'alice-invalidated': 'Experience for the invalidated scenario.',
  'bob-reads': 'The same scenario from another key yields another ID.',
  'bob-evaluates-alice-reads': 'Evaluation of another author\'s experience.',
  'alice-evaluates-own-reads': 'An author may evaluate their own experience.',
  'alice-retracts-reads': 'Retraction of the author\'s own experience.',
  'bob-retracts-evaluation': 'Retraction of the author\'s own evaluation.',
  'bob-evaluates-evaluation': 'Well formed alone. A batch rejects it because the target is an evaluation.',
  'bob-retracts-alice-reads': 'Well formed alone. A batch rejects it because the target has another author.',
  'bob-evaluates-retraction': 'Well formed alone. A batch rejects it because the target is a retraction.',
  'alice-retracts-retraction': 'Well formed alone. A batch rejects it because the target is a retraction.',
  'bob-evaluates-unknown': 'Well formed alone. A batch rejects it while the target is absent.',
  'reference-vector': 'The published reference vector in spec/experience.json.',
};
for (const [name, unit] of Object.entries(valid)) accept(name, descriptions[name], unit);

const reordered = clone(base);
reordered.body = Object.fromEntries(Object.entries(reordered.body).reverse());
reordered.body.evidence = Object.fromEntries(Object.entries(reordered.body.evidence).reverse());
accept('body-fields-reordered', 'The receiver rebuilds the canonical order, so member order in the received JSON does not matter.', reordered);

const reorderedEnvelope = { signature: base.signature, body: base.body, id: base.id };
accept('envelope-fields-reordered', 'Member order of the envelope does not matter.', reorderedEnvelope);

// Numbers are compared by value after parsing. The raw JSON for this case is kept in `json`.
units.push({
  name: 'evidence-number-with-fraction',
  rule: 'Numbers compare by value after JSON parsing: 8.0 and 8e0 equal 8. The canonical bytes still use 8.',
  json: JSON.stringify(base).replace('"baselineReads":8', '"baselineReads":8.0').replace('"originReads":1', '"originReads":1e0'),
  valid: true,
});

let u;
u = clone(base); u.extra = true; reject('envelope-extra-field', 'The envelope has exactly id, body and signature.', u);
u = clone(base); delete u.signature; reject('envelope-missing-signature', 'The envelope has exactly id, body and signature.', u);
reject('envelope-is-array', 'An envelope is a JSON object.', [base.id, base.body, base.signature]);
u = clone(base); u.id = base.id.toUpperCase(); reject('id-uppercase', 'The ID is 64 lowercase hexadecimal characters.', u);
u = clone(base); u.id = valid['alice-writes'].id; reject('id-of-another-body', 'The ID is the SHA-256 of the signed bytes.', u);
u = clone(base); u.id = 1; reject('id-not-a-string', 'The ID is a string.', u);

u = clone(base.body); u.note = 'hi'; reject('body-extra-field', 'The body has exactly the six profile fields.', forge(u));
u = clone(base.body); delete u.target; reject('body-missing-target', 'A missing target is not null.', forge(u));
u = clone(base.body); u.protocol = 'cixp/cache-lab/2'; reject('body-other-protocol', 'The protocol field is cixp/cache-lab/1.', forge(u));
u = clone(base.body); u.kind = 'evaluation'; reject('kind-disagrees-with-target', 'An evaluation has a target. A body with target null is an experience.', forge(u));
u = clone(base.body); u.scenario = 'Reads'; reject('scenario-not-in-vocabulary', 'The scenario is reads, writes or invalidated, compared exactly.', forge(u));
u = clone(base.body); u.evidence.staleReads = 1; reject('evidence-not-recomputed', 'The receiver recomputes the evidence from the scenario.', forge(u));
u = clone(base.body); u.evidence.originReads = true; reject('evidence-boolean', 'Booleans are not numbers, even where a language treats true as 1.', forge(u));
u = clone(base.body); u.evidence.originReads = '1'; reject('evidence-string', 'A string is not a number.', forge(u));
u = clone(base.body); u.evidence.extra = 0; reject('evidence-extra-field', 'The evidence has exactly three fields.', forge(u));
u = clone(valid['alice-retracts-reads'].body); u.scenario = 'reads'; u.evidence = clone(base.body.evidence);
reject('retraction-with-scenario', 'The kind follows from target and scenario: with both set, the body is an evaluation.', forge(u));
u = clone(valid['alice-retracts-reads'].body); u.evidence = clone(base.body.evidence);
reject('retraction-with-evidence', 'A retraction has scenario null and evidence null.', forge(u));
u = clone(valid['bob-evaluates-alice-reads'].body); u.target = u.target.toUpperCase();
reject('target-uppercase', 'A target is a 64 character lowercase hexadecimal ID.', forge(u, keys.bob));

u = clone(base); u.signature = forge(base.body, keys.bob).signature; reject('signature-by-another-key', 'The signature verifies under the author key.', u);
u = clone(base); u.signature = (u.signature[0] === 'A' ? 'B' : 'A') + u.signature.slice(1); reject('signature-altered', 'The signature verifies under the author key.', u);
u = clone(base); u.signature = base.signature.slice(0, 85) + String.fromCharCode(base.signature.charCodeAt(85) + 1);
reject('signature-noncanonical-base64url', 'Unpadded base64url with zero trailing bits: 86 characters, the last one encoding 2 bits.', u);
u = clone(base); u.signature = Buffer.from(base.signature, 'base64url').toString('base64');
reject('signature-standard-base64', 'Only the base64url alphabet without padding is accepted.', u);
{
  const sig = Buffer.from(base.signature, 'base64url');
  let s = 0n;
  for (let i = 31; i >= 0; i--) s = (s << 8n) | BigInt(sig[32 + i]);
  s += L;
  for (let i = 0; i < 32; i++) { sig[32 + i] = Number(s & 0xffn); s >>= 8n; }
  u = clone(base); u.signature = sig.toString('base64url');
  reject('signature-scalar-not-reduced', 'RFC 8032 rejects a signature whose S is not below the group order L.', u);
}
u = clone(base.body); u.author = Buffer.alloc(32, 0xff).toString('base64url');
reject('author-not-a-point', 'The author is a valid Ed25519 public key encoding.', forge(u));
u = clone(base.body); u.author = base.body.author.slice(0, 42) + String.fromCharCode(base.body.author.charCodeAt(42) + 1);
reject('author-noncanonical-base64url', 'Unpadded base64url with zero trailing bits: 43 characters, the last one encoding 4 bits.', forge(u));
u = clone(base.body); u.author = base.body.author.slice(0, 42);
reject('author-short', 'The author encodes exactly 32 bytes.', forge(u));

// Hand-built signatures for the Ed25519 edge cases. Extended coordinates, as in RFC 8032.
const P = 2n ** 255n - 19n;
const mod = (a) => ((a % P) + P) % P;
const power = (b, e) => { let r = 1n; b = mod(b); while (e) { if (e & 1n) r = r * b % P; b = b * b % P; e >>= 1n; } return r; };
const inverse = (a) => power(a, P - 2n);
const D = mod(-121665n * inverse(121666n));
const leInt = (bytes) => bytes.reduceRight((acc, byte) => (acc << 8n) | BigInt(byte), 0n);
const leBytes = (n) => { const out = Buffer.alloc(32); for (let i = 0; i < 32; i++) { out[i] = Number(n & 0xffn); n >>= 8n; } return out; };
function decodePoint(bytes) {
  const y = leInt(bytes) & ((1n << 255n) - 1n);
  const sign = bytes[31] >> 7;
  const x2 = mod((y * y - 1n) * inverse(D * y * y + 1n));
  let x = power(x2, (P + 3n) / 8n);
  if (mod(x * x - x2) !== 0n) x = mod(x * power(2n, (P - 1n) / 4n));
  if (mod(x * x - x2) !== 0n) throw Error('not a point');
  if (Number(x & 1n) !== sign) x = mod(-x);
  return [x, y, 1n, mod(x * y)];
}
function addPoints([x1, y1, z1, t1], [x2, y2, z2, t2]) {
  const a = mod((y1 - x1) * (y2 - x2)), b = mod((y1 + x1) * (y2 + x2));
  const c = mod(2n * D * t1 * t2), d = mod(2n * z1 * z2);
  const e = b - a, f = d - c, g = d + c, h = b + a;
  return [mod(e * f), mod(g * h), mod(f * g), mod(e * h)];
}
function multiply(scalar, point) {
  let result = [0n, 1n, 1n, 0n];
  for (; scalar > 0n; scalar >>= 1n, point = addPoints(point, point)) if (scalar & 1n) result = addPoints(result, point);
  return result;
}
function encodePoint([x, y, z]) {
  const zi = inverse(z), ax = mod(x * zi), ay = mod(y * zi);
  const out = leBytes(ay);
  if (ax & 1n) out[31] |= 0x80;
  return out;
}
const BASE = decodePoint(leBytes(mod(4n * inverse(5n))));
const sha512Int = (...parts) => leInt(createHash('sha512').update(Buffer.concat(parts)).digest()) % L;

// Every listed weak key really has small order: eight times the point is the identity.
const identityBytes = encodePoint([0n, 1n, 1n, 0n]).toString('hex');
for (const hex of ['0100000000000000000000000000000000000000000000000000000000000000',
  'ecffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f',
  '0000000000000000000000000000000000000000000000000000000000000000',
  '0000000000000000000000000000000000000000000000000000000000000080',
  '26e8958fc2b227b045c3f489f2ef98f0d5dfac05d3c63339b13802886d53fc05',
  '26e8958fc2b227b045c3f489f2ef98f0d5dfac05d3c63339b13802886d53fc85',
  'c7176a703d4dd84fba3c0b760d10670f2a2053fa2c39ccc64ec7fd7792ac037a',
  'c7176a703d4dd84fba3c0b760d10670f2a2053fa2c39ccc64ec7fd7792ac03fa']) {
  if (encodePoint(multiply(8n, decodePoint(Buffer.from(hex, 'hex')))).toString('hex') !== identityBytes) throw Error('not small order: ' + hex);
}

// A key nobody holds: with the identity point as author, R = identity and S = 0 satisfy the equation for any message.
u = clone(base.body); u.author = Buffer.from(identityBytes, 'hex').toString('base64url');
{
  const forged = forge(u);
  forged.signature = Buffer.concat([Buffer.from(identityBytes, 'hex'), Buffer.alloc(32)]).toString('base64url');
  reject('author-small-order', 'A key of small order has no secret behind it: R = identity and S = 0 verify for any message.', forged);
}
// R carries a point of order 8. The cofactored equation accepts it, the profile's cofactorless equation does not.
{
  const seed = createHash('sha256').update('cixp conformance key alice').digest();
  const h = createHash('sha512').update(seed).digest();
  h[0] &= 248; h[31] &= 127; h[31] |= 64;
  const secret = leInt(h.subarray(0, 32));
  const publicBytes = Buffer.from(base.body.author, 'base64url');
  const torsion = decodePoint(Buffer.from('26e8958fc2b227b045c3f489f2ef98f0d5dfac05d3c63339b13802886d53fc05', 'hex'));
  const r = sha512Int(Buffer.from('cixp conformance torsion nonce'));
  const R = encodePoint(addPoints(multiply(r, BASE), torsion));
  const bytes = signedBytes(base.body);
  const s = (r + sha512Int(R, publicBytes, bytes) * secret) % L;
  u = clone(base); u.signature = Buffer.concat([R, leBytes(s)]).toString('base64url');
  reject('signature-needs-cofactor', 'Verification is cofactorless: the encoding of [S]B - [k]A must equal R byte for byte, so a small-order component in R fails.', u);
}

// Batches: the receiver checks every envelope, then the relations in the union of its state and the batch.
const batches = [];
const batch = (name, rule, state, incoming, outcome) => batches.push({ name, rule, state, incoming, ...outcome });
batch('single-experience', 'An experience needs nothing else.', [], ['alice-reads'], { valid: true, withdrawn: [] });
batch('evaluation-before-its-target', 'Order inside a batch does not matter.', [], ['bob-evaluates-alice-reads', 'alice-reads'], { valid: true, withdrawn: [] });
batch('evaluation-target-in-state', 'Targets may already be in local state.', ['alice-reads'], ['bob-evaluates-alice-reads'], { valid: true, withdrawn: [] });
batch('evaluation-target-missing', 'A target must exist in the union.', [], ['bob-evaluates-unknown'], { valid: false });
batch('retraction-by-author', 'A retraction marks only its direct target.', [], ['alice-reads', 'bob-evaluates-alice-reads', 'alice-retracts-reads'], { valid: true, withdrawn: ['alice-reads'] });
batch('retraction-of-evaluation', 'An author may withdraw their evaluation.', ['alice-reads'], ['bob-evaluates-alice-reads', 'bob-retracts-evaluation'], { valid: true, withdrawn: ['bob-evaluates-alice-reads'] });
batch('retraction-by-another-author', 'Only the author of the target can retract it.', [], ['alice-reads', 'bob-retracts-alice-reads'], { valid: false });
batch('evaluation-of-evaluation', 'An evaluation targets an experience.', [], ['alice-reads', 'bob-evaluates-alice-reads', 'bob-evaluates-evaluation'], { valid: false });
batch('evaluation-of-retraction', 'Nothing may target a retraction.', [], ['alice-reads', 'alice-retracts-reads', 'bob-evaluates-retraction'], { valid: false });
batch('retraction-of-retraction', 'Nothing may target a retraction.', [], ['alice-reads', 'alice-retracts-reads', 'alice-retracts-retraction'], { valid: false });
batch('duplicates-collapse', 'Repeated envelopes are one record.', ['alice-reads'], ['alice-reads', 'alice-reads'], { valid: true, withdrawn: [] });
batch('one-bad-envelope-rejects-all', 'An invalid envelope aborts the whole batch.', [], ['alice-reads', 'signature-altered'], { valid: false });

for (const unit of units) {
  if (unit.valid) {
    const envelope = unit.envelope ?? JSON.parse(unit.json);
    const checked = verifyUnit(envelope);
    unit.id = checked.id;
    unit.signedBytes = signedBytes({ protocol, kind: checked.body.kind, author: checked.body.author, target: checked.body.target,
      scenario: checked.body.scenario, evidence: checked.body.evidence && {
        baselineReads: checked.body.evidence.baselineReads, originReads: checked.body.evidence.originReads, staleReads: checked.body.evidence.staleReads } }).toString('hex');
  }
}

// Every expectation is confirmed against the reference reader before it is written.
const byName = new Map(units.map((x) => [x.name, x.envelope ?? JSON.parse(x.json)]));
for (const unit of units) {
  let ok = true;
  try { verifyUnit(unit.envelope ?? JSON.parse(unit.json)); } catch { ok = false; }
  if (ok !== unit.valid) throw Error(`Reference reader disagrees on unit ${unit.name}`);
}
for (const b of batches) {
  let ok = true;
  const all = [...b.state, ...b.incoming].map((n) => byName.get(n));
  try { all.forEach(verifyUnit); validateGraph(all); } catch { ok = false; }
  if (ok !== b.valid) throw Error(`Reference reader disagrees on batch ${b.name}`);
  if (ok) {
    const withdrawn = new Set(all.filter((x) => x.body.kind === 'retraction').map((x) => x.body.target));
    const names = [...new Set([...b.state, ...b.incoming])].filter((n) => withdrawn.has(byName.get(n).id));
    if (JSON.stringify(names) !== JSON.stringify(b.withdrawn)) throw Error(`Withdrawn set differs on batch ${b.name}`);
  }
}

const suite = {
  profile: protocol,
  description: 'Conformance cases for cixp/cache-lab/1. A reader passes when it accepts exactly the cases marked valid, reproduces id and signedBytes for each of them and reaches the same batch outcomes.',
  keys: Object.fromEntries(Object.entries(keys).map(([n, k]) => [n, authorOf(k)])),
  units,
  batches,
};
const text = JSON.stringify(suite, null, 2) + '\n';
if (process.argv.includes('--check')) {
  if (readFileSync(outFile, 'utf8') !== text) { console.error('spec/conformance/profile-1.json is out of date'); process.exit(1); }
  console.log(`conformance suite up to date: ${units.length} envelopes, ${batches.length} batches`);
} else {
  writeFileSync(outFile, text);
  console.log(`wrote ${units.length} envelopes and ${batches.length} batches`);
}
