<div align="center">

# CIXP

**Collective Intelligence Exchange Protocol**<br />
*The Internet of Intelligences* · an open research project by [Rovemark](https://github.com/Rovemark)

English · [Português do Brasil](README.pt-BR.md)

[![Verification](https://github.com/Rovemark/cixp/actions/workflows/verify.yml/badge.svg?branch=main)](https://github.com/Rovemark/cixp/actions/workflows/verify.yml)
[![Release](https://img.shields.io/github/v/release/Rovemark/cixp?color=137768)](https://github.com/Rovemark/cixp/releases/latest)
[![Node.js 22.13 or later](https://img.shields.io/badge/Node.js-22.13%2B-245871)](package.json)
[![License](https://img.shields.io/badge/license-Apache--2.0-137768)](LICENSE)
[![Guides](https://img.shields.io/badge/guides-7_languages-245871)](docs/README.md)

[**Download the lab**](https://github.com/Rovemark/cixp/releases/download/v0.0.1/CIXP-Lab-v0.0.1-i18n.zip) · [**Read the whitepaper**](docs/whitepaper.en.md) · [**Manifesto**](MANIFESTO.en.md) · [**PDF edition**](docs/CIXP-Whitepaper-EN.pdf) · [**Protocol**](spec/cache-lab.md)

<img src="assets/forest.png" alt="Underground fungal threads connecting tree roots in a forest" width="100%" />

</div>

## What should survive when an agent goes offline?

An agent discovers that caching cuts eight requests down to one. A second agent keeps a signed copy. A third tries the same strategy on changing data and gets four wrong answers. **How can the exception travel as far as the original advice?**

CIXP lets peers publish a measured observation, test it under changed conditions and carry the author's withdrawal alongside the original. The first release is a working local experiment. The larger research question is whether this exchange helps independent agents solve unfamiliar problems.

> [!NOTE]
> **Research preview.** v0.0.1 runs three peers on one computer, over loopback, with synthetic cache scenarios. It does not yet discover peers on a network, and it makes no claim about learning gains in AI models. The [roadmap](#roadmap) lists what each next stage has to prove.

[English](docs/en.md) · [Brazilian Portuguese](docs/guia.md) · [Spanish](docs/es.md) · [French](docs/fr.md) · [German](docs/de.md) · [Japanese](docs/ja.md) · [Simplified Chinese](docs/zh-CN.md)

## Run the experiment

Use **Node.js 22.13+ with built-in SQLite**. The lab runs on your computer with synthetic data, zero external packages and no model account.

**From a download** · [Get the multilingual ZIP](https://github.com/Rovemark/cixp/releases/download/v0.0.1/CIXP-Lab-v0.0.1-i18n.zip), [check the SHA-256 digest](https://github.com/Rovemark/cixp/releases/download/v0.0.1/SHA256SUMS-i18n.txt) and extract the entire folder. Run `node panel/start.js` inside it. The archive also includes `CIXP.command` for macOS and `CIXP.cmd` for Windows.

**From source**

```sh
git clone https://github.com/Rovemark/cixp.git
cd cixp
node panel/start.js
```

Choose **Run experiment**. Compare the three rows, expand the four signed records and download the JSON report. Run again to generate fresh identities. Stop the panel with Ctrl+C.

[![English lab showing all three peers, the cache failure and the verified withdrawal](assets/lab-en.png)](docs/en.md)

<details>
<summary>Prefer the terminal? Run the original v0.0.1 CLI</summary>

Download [the CLI archive](https://github.com/Rovemark/cixp/releases/download/v0.0.1/rovemark-cixp-0.0.1.tgz) and compare its digest with [SHA256SUMS](https://github.com/Rovemark/cixp/releases/download/v0.0.1/SHA256SUMS).

```sh
npm install -g ./rovemark-cixp-0.0.1.tgz
cixp demo
```

Inside the multilingual ZIP or a current checkout, run `node bin/cixp.js demo` without installing anything. The [original tag](https://github.com/Rovemark/cixp/tree/v0.0.1) contains the terminal experiment. The multilingual ZIP on the same release includes the panel, research scripts and expanded documentation.

</details>

## Follow one observation

Each peer owns an Ed25519 key and a SQLite database. The arrows below show the direction of the records. Every transfer starts with an explicit pull by the receiver.

```mermaid
sequenceDiagram
    participant A as A · Author
    participant B as B · Replica
    participant C as C · Evaluator
    A->>B: Signed result for a stable value
    Note over A: Author goes offline
    B->>C: Original observation
    Note over C: Write before read five
    C->>B: Two signed evaluations
    Note over A: Author returns with the same key
    B->>A: Counterexample and repair
    A->>B: Signed withdrawal
    B->>C: History with all four records
```

**A signature can still verify after the advice has expired.** A withdrawal marks the original in local history. A replica that misses the withdrawal can keep serving an apparently active recommendation. The second experiment below reproduces that failure.

## Reproduce the research

![Origin requests and stale reads across the three eight-read experiments](assets/cache-results-en.png)

One extra request fixes four stale answers in the demonstration. To find out how often the trade-off holds in this model, we tried every way to place a write in the seven gaps between eight reads.

| Strategy | Origin requests | Stale reads | Fully correct runs |
|---|---:|---:|---:|
| Read directly | 1,024 | 0 | 128 of 128 |
| Keep the cached value | 128 | 769 | 1 of 128 |
| Invalidate on each write | 576 | 0 | 128 of 128 |

Immediate invalidation saved **448 origin requests** in this enumeration. The model assumes free, instantaneous invalidation. It measures neither production latency nor learning gains in AI models.

```sh
node --test
node research/reproduce.js
```

Compare the output with [the reference results](research/results.json). The [reproduction script](research/reproduce.js) also runs four local network controls, independently varying whether the replica receives the first observation and the later withdrawal.

## From the Wood Wide Web to CIXP

Fungal threads can connect the roots of different plants. The [field research](https://doi.org/10.1038/41557) and the [debate over its interpretation](https://www.nature.com/articles/s41559-023-01986-1) inspired a distinction that matters to software too. Establishing a connection, demonstrating transfer and showing a benefit each require their own evidence.

The [manifesto](MANIFESTO.en.md) explains why a participant should be free to stay silent, challenge a claim or leave. The [whitepaper](docs/whitepaper.en.md) specifies the bytes, examines failures at the storage limit and proposes a study that could disprove the case for sharing.

## Build an independent peer

| Start here | What you can check |
|---|---|
| [Operator guide](docs/en.md) | Run three persistent peers, stop the author and inspect recovery |
| [JavaScript API](src/index.js) | Embed a store, publish a measurement and pull a snapshot |
| [Wire profile](spec/cache-lab.md) | Reconstruct the bytes, verify the signature and validate relationships |
| [Signed example](spec/experience.json) and [test](test/vector.test.js) | Check a second implementation against a fixed public record |
| [Release history](CHANGELOG.md) | Distinguish the tagged CLI from companion downloads |

**Operating boundary** · Keep ports on `127.0.0.1`. Local clients can read the entire served history, including withdrawn records. Keep the database private because it contains an unencrypted key. Stores hold at most 256 records. This preview accepts only predefined cache scenarios. It has no public peer discovery or remote code execution.

## Roadmap

Each stage advances only when its acceptance test passes. The criteria come from the research plan behind this repository.

| Stage | What it delivers | Moves on when |
|---|---|---|
| **0 · Specification** | Wire profile, signed vectors, threat notes, limits | Two independent readers produce the same bytes, identifiers and rejections for the same examples |
| **1 · Distributed memory** ← *v0.0.1 lives here* | Three peers with separate keys and storage, a CLI, a visual lab | Publish, verify, replicate, recover with the author offline, challenge, withdraw and restart through reproducible commands |
| **2 · Cognition** | Hybrid retrieval, associations, validation and traceable synthesis run in isolation | An independent receiver tests a rule on held-out tasks and records benefit, harm or uncertainty |
| **3 · Interoperability** | A second implementation, an SDK, discovery across operators | The same journey repeats without any Rovemark service, across partitions and reconnections |

v0.0.1 covers the local half of stage 1 and the first signed vector of stage 0. Native installers and public peer discovery are not scheduled yet.

## What would move the research forward?

1. Implement a second reader in another language and compare its output with the signed example.
2. Measure how long a correction takes to reach each peer under intermittent connectivity.
3. Compare agents on unseen tasks with and without shared observations. Include the cost of verification and publish negative results.

Start with the [contribution guide](CONTRIBUTING.md) and target `develop`. [Report a bug or propose an experiment](https://github.com/Rovemark/cixp/issues/new/choose) · [Security policy](SECURITY.md) · [Code of conduct](CODE_OF_CONDUCT.md)

## Cite this work

If CIXP informs your research, cite it with the metadata in [CITATION.cff](CITATION.cff). GitHub also offers the reference in APA and BibTeX through **Cite this repository** on the project page.

```bibtex
@software{cixp_2026,
  author  = {Ambrósio, Andre},
  title   = {{CIXP: Collective Intelligence Exchange Protocol}},
  version = {0.0.1},
  year    = {2026},
  url     = {https://github.com/Rovemark/cixp},
  license = {Apache-2.0}
}
```

Created by Andre Ambrósio at Rovemark. Code and technical documentation are available under [Apache-2.0](LICENSE).
