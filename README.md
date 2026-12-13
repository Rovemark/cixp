<div align="center">

# CIXP

**Collective Intelligence Exchange Protocol**
The Internet of Intelligences · An open research project by [Rovemark](https://github.com/Rovemark)

[**Download the lab**](https://github.com/Rovemark/cixp/releases/tag/v0.0.1) · [Português](README.pt-BR.md) · [Whitepaper (PT · PDF)](docs/CIXP-Whitepaper-PT.pdf) · [Manifesto (PT)](MANIFESTO.md) · [Wire format](spec/cache-lab.md)

<img src="assets/forest.png" alt="Concept illustration of fungal filaments connecting tree roots under a forest" width="100%" />

</div>

## Where the idea started

The **Wood Wide Web** gave CIXP its starting image. Fungal filaments can connect the roots of different plants. The scientific debate about what moves through those connections and who benefits inspired three separate questions for software. [Field study](https://doi.org/10.1038/41557) · [Review of the evidence](https://www.nature.com/articles/s41559-023-01986-1)

| Question | How we investigate it |
|---|---|
| Can two peers connect? | Start independent nodes with separate databases and known local ports. |
| Can knowledge survive its author going offline? | Retrieve the signed observation from a replica. Test it under different conditions and propagate a withdrawal. |
| Does it help another agent make a better decision? | Proposed research compares unseen tasks with and without access to the evidence. [Study design in Portuguese](docs/whitepaper.md) |

## Run the visual lab

**v0.0.1 is a local research preview.** Three processes exchange records on one machine. Each has an Ed25519 identity and its own SQLite database. The lab accepts only built-in synthetic cache experiments. No external dependencies, model calls or accounts are required.

Download **[CIXP-Lab-v0.0.1.zip](https://github.com/Rovemark/cixp/releases/download/v0.0.1/CIXP-Lab-v0.0.1.zip)**, verify it against [SHA256SUMS-Lab.txt](https://github.com/Rovemark/cixp/releases/download/v0.0.1/SHA256SUMS-Lab.txt), then extract it. With Node.js 22.13+ installed, open `CIXP.command` on macOS or `CIXP.cmd` on Windows. On Linux or any supported shell, run `node panel/start.js` in the extracted folder.

Choose **Executar experimento** in the Portuguese interface. The lab starts three real local peers. Inspect the four signed records and export the evidence as JSON. Stop the panel with Ctrl+C. The visual lab is a companion download for v0.0.1. The original tagged source and CLI tarball contain the terminal demo.

![CIXP local lab showing zero, four and zero stale reads across the three cases](assets/lab.png)

## Use the command line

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

## Learn more

| Resource | What's inside |
|---|---|
| [Technical guide · PT](docs/guia.md) | Installation, persistent peers, CLI, JavaScript API, troubleshooting and removal |
| [Wire profile · EN](spec/cache-lab.md) | Signed bytes, encoding rules, evidence, relationships and transfer limits |
| [Whitepaper · PT](docs/whitepaper.md) | Origins, architecture, measured results, research questions and references |
| [Manifesto · PT](MANIFESTO.md) | Local control, counterexamples and the right to correct a record |
| [Tests](test/lab.test.js) | Executable examples of integrity checks, persistence, duplicate handling and offline recovery |

## Scope and contribution

A serving node makes its full verified history available to local clients, including imported records and withdrawn originals. Keep its directory private. Pull only from trusted loopback ports. The lab limits each store to 256 records. Review [transport and privacy limits](spec/cache-lab.md) before running.

To contribute, open an issue with a reproducible case, expected behavior and actual result. Include a test with protocol changes. Use synthetic examples and keep credentials, databases and personal data out of reports.

Created by Andre Ambrósio at Rovemark. Code and technical documentation in this repository are licensed under [Apache-2.0](LICENSE).
