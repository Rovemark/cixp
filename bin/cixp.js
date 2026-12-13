#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
import { parseArgs } from 'node:util';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { Store, experiment, serve, sync } from '../src/index.js';
import { demo } from '../src/demo.js';

process.umask(0o077);
const version = JSON.parse(readFileSync(new URL('../package.json', import.meta.url))).version;
const help = `CIXP Node ${version} • local cache lab
  cixp demo
  cixp init [--dir PATH]
  cixp serve [--port PORT]                Read-only 127.0.0.1 peer (default 7401)
  cixp run --case reads|writes|invalidated  Local experiment, never published
  cixp publish --case CASE [--target ID] --share
  cixp sync --port PORT                  Pull from a known local peer
  cixp recall [--id ID]                  Local query, including evaluations and withdrawals
  cixp retract --id ID --share
  cixp verify                            Check local signatures, evidence and references

All store commands accept --dir PATH (default ~/.cixp). Use a separate directory per node.
Only share synthetic data. Local processes can read the full served history.`;

function print(value) {
  console.log(JSON.stringify(value));
}

async function main() {
  const args = process.argv.slice(2);
  const command = args.shift();
  if (!command || command === '--help' || command === 'help') return console.log(help);
  if (command === '--version') return console.log(version);

  const options = {
    init: [], serve: ['port'], run: ['case'], publish: ['case', 'target', 'share'],
    sync: ['port'], recall: ['id'], retract: ['id', 'share'], verify: [], demo: []
  };
  if (!Object.hasOwn(options, command)) throw Error('Unknown command. See cixp --help');
  const flags = [...options[command]];
  if (!['run', 'demo'].includes(command)) flags.push('dir');
  const { values } = parseArgs({
    args,
    options: Object.fromEntries(flags.map(flag =>
      [flag, { type: flag === 'share' ? 'boolean' : 'string' }]))
  });
  if (command === 'demo') return demo();
  if (command === 'run') return print(experiment(values.case));
  if (command === 'retract' && !values.id) throw Error('Missing --id');
  if (command === 'publish' && !values.case) throw Error('Missing --case');
  const store = new Store(values.dir || join(homedir(), '.cixp'));
  try {
    switch (command) {
      case 'init': return print({ author: store.author });
      case 'serve': {
        const server = await serve(store, Number(values.port ?? 7401));
        print({ author: store.author, port: server.address().port });
        await new Promise(resolve => {
          const stop = () => server.close(resolve);
          process.once('SIGINT', stop);
          process.once('SIGTERM', stop);
        });
        return;
      }
      case 'publish': return print(store.publish(values.case, values));
      case 'sync': return print(await sync(store, Number(values.port)));
      case 'recall': return print(store.recall(values.id));
      case 'retract': return print(store.publish(null, { target: values.id, share: values.share }));
      case 'verify': return print({ verified: store.snapshot().length });
    }
  } finally {
    store.close();
  }
}

main().catch(error => {
  console.error('cixp: ' + error.message);
  process.exitCode = 1;
});
