#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Differential check between the reference reader and readers/python. Mutates the valid envelopes
// of the conformance suite with a seeded generator and requires both readers to agree on every case.
// Usage: node scripts/differential.js [cases] [seed]
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { verifyUnit } from '../src/unit.js';

const total = Number(process.argv[2] ?? 3000);
let seed = Number(process.argv[3] ?? 1) >>> 0;
const random = () => {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (list) => list[Math.floor(random() * list.length)];

const suite = JSON.parse(readFileSync(new URL('../spec/conformance/profile-1.json', import.meta.url), 'utf8'));
const seeds = suite.units.filter((u) => u.valid && u.envelope).map((u) => u.envelope);
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_+/=. 0aF';
const odd = [null, true, false, 0, 1, 8, 8.5, -1, '', 'reads', [], {}, '8'];
const scenarios = ['reads', 'writes', 'invalidated', 'Reads', 'write', null];
const kinds = ['experience', 'evaluation', 'retraction', 'Experience', null];

function editString(s) {
  const i = Math.floor(random() * (s.length + 1));
  switch (Math.floor(random() * 4)) {
    case 0: return s.slice(0, i) + pick(alphabet) + s.slice(i + 1);
    case 1: return s.slice(0, i) + s.slice(i + 1);
    case 2: return s.slice(0, i) + pick(alphabet) + s.slice(i);
    default: return s.toUpperCase();
  }
}

function mutate(envelope) {
  const e = JSON.parse(JSON.stringify(envelope));
  const steps = 1 + Math.floor(random() * 2);
  for (let n = 0; n < steps; n++) {
    const where = pick(['envelope', 'body', 'evidence']);
    const obj = where === 'envelope' ? e : where === 'body' ? e.body : e.body?.evidence;
    if (!obj || typeof obj !== 'object') continue;
    const key = pick(Object.keys(obj).concat(['extra']));
    const action = Math.floor(random() * 6);
    if (action === 0) delete obj[key];
    else if (action === 1) obj[key] = pick(odd);
    else if (action === 2 && typeof obj[key] === 'string') obj[key] = editString(obj[key]);
    else if (action === 3 && where === 'body') { obj.scenario = pick(scenarios); obj.kind = pick(kinds); }
    else if (action === 4 && where === 'evidence') obj[key] = pick([0, 1, 2, 4, 8, true, 8.0, '1', null]);
    else if (action === 5 && key === 'signature' && typeof obj.signature === 'string') {
      const bytes = Buffer.from(obj.signature, 'base64url');
      if (bytes.length) bytes[Math.floor(random() * bytes.length)] ^= 1 << Math.floor(random() * 8);
      obj.signature = bytes.toString('base64url');
    }
  }
  return e;
}

const cases = Array.from({ length: total }, () => mutate(pick(seeds)));
const reference = cases.map((c) => { try { return verifyUnit(c).id; } catch { return null; } });

const python = spawnSync('python3', ['-c', `
import json, sys
sys.path.insert(0, 'readers/python')
import cixp_reader as r
for line in sys.stdin:
    try:
        print(r.verify_envelope(json.loads(line))[0])
    except Exception:
        print('-')
`], { input: cases.map((c) => JSON.stringify(c)).join('\n') + '\n', encoding: 'utf8', maxBuffer: 1 << 26 });
if (python.status !== 0) { console.error(python.stderr); process.exit(1); }
const answers = python.stdout.trim().split('\n').map((line) => (line === '-' ? null : line));

let disagreements = 0;
cases.forEach((c, i) => {
  if (reference[i] !== answers[i]) {
    disagreements++;
    if (disagreements <= 5) console.log('disagreement', JSON.stringify({ reference: reference[i], python: answers[i], envelope: c }));
  }
});
const accepted = reference.filter(Boolean).length;
console.log(`differential: ${total} mutated envelopes, ${accepted} accepted and ${total - accepted} rejected by the reference, ${disagreements} disagreements`);
process.exit(disagreements ? 1 : 0);
