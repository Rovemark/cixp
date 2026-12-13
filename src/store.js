// SPDX-License-Identifier: Apache-2.0
import { createPrivateKey, createPublicKey, generateKeyPairSync } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { issue, verifyUnit, checkId } from './unit.js';

export const capacity = 256;

export function validateGraph(units) {
  const index = new Map(units.map(unit => [unit.id, unit.body]));
  if (index.size > capacity) throw Error('Local unit quota exceeded');
  for (const { body } of units) {
    if (!body.target) continue;
    const parent = index.get(body.target);
    if (!parent || parent.kind === 'retraction') throw Error('Missing or invalid target');
    if (body.kind === 'retraction' && parent.author !== body.author) {
      throw Error('Only the author can retract a unit');
    }
    if (body.kind === 'evaluation' && parent.kind !== 'experience') {
      throw Error('An evaluation must reference an experience');
    }
  }
}

export class Store {
  #db;
  #key;

  constructor(directory) {
    mkdirSync(directory, { recursive: true, mode: 0o700 });
    this.#db = new DatabaseSync(join(directory, 'node.sqlite'));
    try {
      this.#db.exec(`
        PRAGMA busy_timeout = 3000;
        CREATE TABLE IF NOT EXISTS identity (slot INTEGER PRIMARY KEY, pem TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS units (id TEXT PRIMARY KEY, envelope TEXT NOT NULL);
      `);
      if (!this.#db.prepare('SELECT 1 FROM identity WHERE slot=1').get()) {
        const { privateKey } = generateKeyPairSync('ed25519');
        this.#db.prepare('INSERT OR IGNORE INTO identity VALUES(1, ?)').run(
          privateKey.export({ type: 'pkcs8', format: 'pem' })
        );
      }
      this.#key = createPrivateKey(this.#db.prepare('SELECT pem FROM identity WHERE slot=1').get().pem);
    } catch (error) {
      this.close();
      throw error;
    }
  }

  get author() {
    return createPublicKey(this.#key).export({ format: 'jwk' }).x;
  }

  snapshot() {
    const rows = this.#db.prepare('SELECT id, envelope FROM units ORDER BY id').all();
    const units = rows.map(row => {
      const unit = verifyUnit(JSON.parse(row.envelope));
      if (unit.id !== row.id) throw Error('Local ID mismatch');
      return unit;
    });
    validateGraph(units);
    return units;
  }

  merge(incoming) {
    if (!Array.isArray(incoming) || incoming.length > capacity) throw Error('Invalid batch');
    incoming.forEach(verifyUnit);
    this.#db.exec('BEGIN IMMEDIATE');
    try {
      validateGraph([...this.snapshot(), ...incoming]);
      const insert = this.#db.prepare('INSERT OR IGNORE INTO units VALUES (?, ?)');
      let imported = 0;
      for (const unit of incoming) imported += insert.run(unit.id, JSON.stringify(unit)).changes;
      this.#db.exec('COMMIT');
      return { imported };
    } catch (error) {
      this.#db.exec('ROLLBACK');
      throw error;
    }
  }

  publish(scenario, { target = null, share = false } = {}) {
    if (share !== true) throw Error('Publication requires explicit --share');
    const unit = issue(this.#key, scenario, target);
    this.merge([unit]);
    return unit;
  }

  recall(id) {
    if (id !== undefined) checkId(id);
    const units = this.snapshot();
    const withdrawn = new Set(units.filter(u => u.body.kind === 'retraction').map(u => u.body.target));
    return units.filter(u => id === undefined || u.id === id || u.body.target === id)
      .map(unit => ({ unit, withdrawn: withdrawn.has(unit.id) }));
  }

  close() {
    this.#db.close();
  }
}
