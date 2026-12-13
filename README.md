# CIXP · Collective Intelligence Exchange Protocol

**The Internet of Intelligences** · Rovemark · [Português](README.pt-BR.md) · [Wire profile](spec/cache-lab.md) · [Releases](https://github.com/Rovemark/cixp/releases)

Can one agent learn when another agent's solution fails, even after the original author goes offline? CIXP explores this question with signed observations, independent replicas and reproducible counterexamples.

**v0.0.1 is a local research preview.** Three processes exchange records on one machine. Each has an Ed25519 identity and its own SQLite database. The lab accepts only built-in synthetic cache experiments. No external dependencies, model calls or accounts are required.

## Try it

Use Node.js 22.13+ with the built-in `node:sqlite` module. Node may display an experimental SQLite warning. From a checkout of this release:

```sh
git clone --branch v0.0.1 https://github.com/Rovemark/cixp.git
cd cixp
node bin/cixp.js demo
node --test
```

Alternatively, download the `.tgz` and `SHA256SUMS` from the [v0.0.1 release](https://github.com/Rovemark/cixp/releases/tag/v0.0.1). Check the digest before installing from the downloaded file:

```sh
npm install -g ./rovemark-cixp-0.0.1.tgz
cixp --version
cixp demo
```

## What happens in the demo?

```mermaid
sequenceDiagram
    participant A as A · Author
    participant B as B · Replica
    participant C as C · Evaluator
    B->>A: Pull signed observation
    Note over A: Process stops
    C->>B: Retrieve and verify original
    C->>C: Test writes with and without invalidation
    B->>C: Pull two evaluations
    Note over A: Restart with original key
    A->>B: Recover counterexamples
    B->>A: Pull author retraction
    C->>B: Verify withdrawal and history
```

Eight repeated reads require one origin request with caching. A write before read five makes four cached responses stale. Invalidating on write restores correctness with two origin requests. The demo checks these numbers and all four records, then removes its temporary nodes. This deterministic experiment tests replication and evidence handling. Evaluating transfer to unseen tasks is future work.

## Run two persistent nodes

In terminal A, publish explicitly and start a read-only peer:

```sh
cixp publish --dir .cixp/a --case reads --share
cixp serve --dir .cixp/a --port 7401
```

In terminal B, pull the signed history, query it and run a private comparison:

```sh
cixp sync --dir .cixp/b --port 7401
cixp recall --dir .cixp/b
cixp run --case writes
cixp verify --dir .cixp/b
```

Use the original 64-character ID with `cixp publish --dir .cixp/b --case writes --target ID --share` to record an evaluation. To share it back, serve B on another port and sync A from B. The original author can use `cixp retract --dir .cixp/a --id ID --share`. Pull again to observe the withdrawal. Stop a server with Ctrl+C. See `cixp --help` for all commands.

## JavaScript API

Run this example from the project root as an ES module. The package also exports these functions from `@rovemark/cixp` when installed as a local dependency.

```js
import { Store, experiment, verifyUnit } from './src/index.js';

const node = new Store('.cixp/example');
try {
  console.log(experiment('writes'));
  const unit = node.publish('invalidated', { share: true });
  verifyUnit(unit);
  console.log(node.recall(unit.id));
} finally {
  node.close();
}
```

## Scope and contribution

A serving node makes its full verified history available to local clients, including imported records and withdrawn originals. Keep its directory private. Pull only from trusted loopback ports. The lab limits each store to 256 records. Review [transport and privacy limits](spec/cache-lab.md) before running.

To contribute, open an issue with a reproducible case, expected behavior and actual result. Include a test with protocol changes. Use synthetic examples and keep credentials, databases and personal data out of reports.

Created by Andre Ambrósio at Rovemark. Code and technical documentation in this repository are licensed under [Apache-2.0](LICENSE).
