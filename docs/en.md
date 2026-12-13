# CIXP · Operator and developer guide

[CIXP](../README.md) · [🌐 7](README.md) · [PDF EN](CIXP-Whitepaper-EN.pdf) · [PDF PT](CIXP-Whitepaper-PT.pdf) · [cixp/cache-lab/1](../spec/cache-lab.md)

An agent finds an inexpensive way to read a value. What should a second agent do if that value changes? In this lab you will move a signed observation between processes, record the exception and check what happens when the author withdraws the advice. The Wood Wide Web inspired the question. The experiment tests software on a single machine.

## Start the local lab

[CIXP-Lab-v0.0.1-i18n.zip](https://github.com/Rovemark/cixp/releases/download/v0.0.1/CIXP-Lab-v0.0.1-i18n.zip) · [SHA256SUMS-i18n.txt](https://github.com/Rovemark/cixp/releases/download/v0.0.1/SHA256SUMS-i18n.txt)

Install Node.js 22.13+ with built-in SQLite. Compare the SHA-256 of the ZIP with the file above before extracting. Use shasum -a 256 on macOS, sha256sum on Linux or Get-FileHash -Algorithm SHA256 on Windows with the ZIP path. Run these commands inside the extracted folder. SQLite may print an experimental warning. No npm install or provider account is required.

```sh
node --version
node -e "require('node:sqlite')"
node panel/start.js
```

Keep the printed address private. Select **Run experiment**, expand the records and save the JSON. A second run uses fresh keys. The peers have already exited when results appear. Press Ctrl+C to stop the panel. Use `--no-open` for a manual browser launch or `node bin/cixp.js demo` for the terminal only.

## Read the results

| Scenario | Origin requests | Stale reads |
|---|---:|---:|
| `reads` | 1 | 0 |
| `writes` | 1 | 4 |
| `invalidated` | 2 | 0 |

Each row has eight reads of one key. Both write cases change the value from 1 to 2 before read five. Keeping the old entry gives four stale answers. Invalidating it costs one extra fetch. The fourth record withdraws the original recommendation. Withdrawal preserves the measurements, while invalidation discards a cached value.

## Operate three persistent peers

Start every terminal in the project root. Use fresh directories. Replace ORIGINAL throughout with the 64-character id printed by A, distinct from the author key. Only publish synthetic measurements. The `--share` flag records an explicit decision to share.

**A · Author** — Start the first server after saving its observation ID.

```sh
node bin/cixp.js init --dir .cixp/a
node bin/cixp.js publish --dir .cixp/a --case reads --share
node bin/cixp.js serve --dir .cixp/a --port 7401
```

**B · Replica** — In a second terminal pull twice. The second import should add zero records. Once B is serving, stop A with Ctrl+C.

```sh
node bin/cixp.js sync --dir .cixp/b --port 7401
node bin/cixp.js sync --dir .cixp/b --port 7401
node bin/cixp.js serve --dir .cixp/b --port 7402
```

**C · Evaluator** — Retrieve the result through B. The run command measures locally. Publish the exception and the repair as separate evaluations.

```sh
node bin/cixp.js sync --dir .cixp/c --port 7402
node bin/cixp.js recall --dir .cixp/c --id ORIGINAL
node bin/cixp.js run --case writes
node bin/cixp.js publish --dir .cixp/c --case writes --target ORIGINAL --share
node bin/cixp.js publish --dir .cixp/c --case invalidated --target ORIGINAL --share
node bin/cixp.js serve --dir .cixp/c --port 7403
```

**A · Review** — In A’s free terminal, update B from C, then A from B. Review the results, withdraw the original with A’s key and restart A.

```sh
node bin/cixp.js sync --dir .cixp/b --port 7403
node bin/cixp.js sync --dir .cixp/a --port 7402
node bin/cixp.js recall --dir .cixp/a --id ORIGINAL
node bin/cixp.js retract --dir .cixp/a --id ORIGINAL --share
node bin/cixp.js serve --dir .cixp/a --port 7401
```

**Final check** — In a free terminal, pass the correction through B to C. Expect four records and withdrawn set to true on the original.

```sh
node bin/cixp.js sync --dir .cixp/b --port 7401
node bin/cixp.js sync --dir .cixp/c --port 7402
node bin/cixp.js verify --dir .cixp/c
node bin/cixp.js recall --dir .cixp/c --id ORIGINAL
```

Stop each server with Ctrl+C. Each directory retains its node.sqlite. Without `--dir` the default is ~/.cixp. No background process pushes corrections. Each receiver must pull.

## JavaScript API

Save as lab.mjs at the project root and run `node lab.mjs`. The first import adds one record. Reusing these directories imports zero on the second run. verifyUnit checks one envelope and merge checks references across the batch.

```js
import { Store, serve, sync, verifyUnit } from './src/index.js';

const author = new Store('.cixp/author');
const reader = new Store('.cixp/reader');
let server;
try {
  const original = author.publish('reads', { share: true });
  server = await serve(author);
  const { imported } = await sync(reader, server.address().port);
  const records = reader.recall(original.id);
  for (const { unit, withdrawn } of records) {
    verifyUnit(unit);
    console.log({ imported, id: unit.id, withdrawn });
  }
} finally {
  server?.close();
  reader.close();
  author.close();
}
```

## Reproduce the two experiments

```sh
node --test
node research/reproduce.js
```

Compare the output with the reference file. The script covers 128 write schedules and four network controls. Immediate, free invalidation avoids 448 of 1,024 origin requests with zero stale reads in the model. In the network controls, a replica that misses a withdrawal can return a signed but outdated view. These results motivate a test with independent agents on unseen tasks. They establish no model performance gain.

[results.json](../research/results.json) · [reproduce.js](../research/reproduce.js) · [experience.json](../spec/experience.json)

## Operations and privacy

Use only trusted local ports. If a port is busy, choose another and update the receiving command. For an unknown target, pull the original first. Transfers stop at five seconds or 256 KiB. A store holds 256 records including withdrawals. Start a separate directory when full. Keep the unencrypted private key and database out of reports. Clients on the machine can read the served history. To remove the lab, stop the servers and remove the extracted files after securing any keys needed for future withdrawals. Report reproducible issues with synthetic examples and your Node.js version.

[CONTRIBUTING](../CONTRIBUTING.md) · [SECURITY](../SECURITY.md) · [Apache-2.0](../LICENSE)
