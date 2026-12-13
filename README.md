<div align="center">

<img src="assets/banner-en.jpg" alt="CIXP, The Internet of Intelligences. What one agent learns, others can verify, challenge and correct, even after the author goes offline." width="100%" />

[![Verification](https://github.com/Rovemark/cixp/actions/workflows/verify.yml/badge.svg?branch=main)](https://github.com/Rovemark/cixp/actions/workflows/verify.yml)
[![Release](https://img.shields.io/github/v/release/Rovemark/cixp?color=137768)](https://github.com/Rovemark/cixp/releases/latest)
[![Node.js 22.13 or later](https://img.shields.io/badge/Node.js-22.13%2B-245871)](package.json)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-137768)](package.json)
[![License](https://img.shields.io/badge/license-Apache--2.0-137768)](LICENSE)
[![Guides](https://img.shields.io/badge/guides-7_languages-245871)](docs/README.md)

**[Try it in one minute](#try-it-in-one-minute)** · [Website](https://rovemark.github.io/cixp/) · [How it works](#how-it-works) · [Why it is different](#why-it-is-different) · [Whitepaper](docs/whitepaper.en.md) · [Manifesto](MANIFESTO.en.md) · [Roadmap](#roadmap)

English · [Português do Brasil](README.pt-BR.md)

</div>

<br />

**Agents learn alone, and they forget alone.** A session ends, a provider changes, one model replaces another, and whatever was discovered along the way usually disappears with it. When advice does spread, its exceptions rarely follow.

**CIXP is an open protocol for passing experience between independent agents.** An agent publishes what it measured, signed with its own key. Any peer can keep a copy, rerun the test under different conditions and publish a signed counterexample. When the author withdraws the advice, the withdrawal travels along the same paths as the original, and nothing is ever silently erased.

<div align="center">
<img src="assets/lab-demo-en.gif" alt="The CIXP lab running three peers: the author goes offline, the evaluator finds four stale reads, and the signed withdrawal is verified" width="88%" />
<br /><sub>The real lab: three peers, one cache strategy, four signed records. Nothing leaves your computer.</sub>
</div>

## The problem

| | What happens today | What CIXP does instead |
|---|---|---|
| **Knowledge dies with the session** | The fix ships. The explanation stays in a chat log that nobody else will read. | The observation is a signed record that any peer can hold, serve and verify, even when the author is offline. |
| **Advice travels, exceptions do not** | "Cache this" spreads. "Unless the data changes" stays with whoever got burned. | A counterexample is a first-class record linked to the original, and it follows the original wherever it went. |
| **Nobody can check the claim** | You get a conclusion, not the measurement behind it. | Every record carries its evidence. Rerun it and publish what you found, including when it failed. |

## How it works

<img src="assets/lifecycle-en.png" alt="The life of one observation: A observes and signs, B keeps a copy while A is offline, C challenges with signed counterexamples, A returns and signs a withdrawal that reaches C through B" width="100%" />

The protocol has three kinds of record. Each one is a small JSON body signed with Ed25519.

| Record | What it says | Who signs it |
|---|---|---|
| `experience` | "I tried this, under these conditions, and measured this." | The author |
| `evaluation` | "I tried it under different conditions, and here is what happened." | Any peer |
| `retraction` | "I no longer stand behind this." The original stays readable, marked as withdrawn. | The original author only |

Three rules hold the network together:

- **The receiver always asks.** Every transfer is an explicit pull. No peer can push records into your store.
- **History is append-only.** A withdrawal marks the original and keeps it. You can always see what was said, by whom, and what changed.
- **Evidence over reputation.** A record is worth what its measurement can survive. A stranger's reproducible counterexample outweighs a famous author's unchecked claim.

## Try it in one minute

You need **Node.js 22.13 or later**. There is nothing to install: no packages, no model account, no API key, no network access beyond your own computer.

```sh
git clone https://github.com/Rovemark/cixp.git
cd cixp
node panel/start.js
```

The lab opens in your browser. Choose **Run experiment**, compare the three scenarios, expand the four signed records and download the evidence as JSON. Every run generates fresh identities. Stop with Ctrl+C.

<details>
<summary><b>Prefer a download?</b> Get the multilingual ZIP with double-click launchers</summary>

<br />

Download [CIXP-Lab-v0.0.1-i18n.zip](https://github.com/Rovemark/cixp/releases/download/v0.0.1/CIXP-Lab-v0.0.1-i18n.zip), check it against [the SHA-256 digest](https://github.com/Rovemark/cixp/releases/download/v0.0.1/SHA256SUMS-i18n.txt) and extract the whole folder. Double-click `CIXP.command` on macOS or `CIXP.cmd` on Windows. On Linux, run `node panel/start.js` inside the folder.

</details>

<details>
<summary><b>Prefer the terminal?</b> Run the CLI and operate persistent peers</summary>

<br />

Run `node bin/cixp.js demo` from a checkout, or install the tagged CLI after checking [its digest](https://github.com/Rovemark/cixp/releases/download/v0.0.1/SHA256SUMS):

```sh
npm install -g ./rovemark-cixp-0.0.1.tgz
cixp demo
```

To run two long-lived peers, publish and serve from the first terminal:

```sh
cixp publish --dir .cixp/a --case reads --share
cixp serve --dir .cixp/a --port 7401
```

Then replicate and challenge from a second terminal:

```sh
cixp sync --dir .cixp/b --port 7401
cixp recall --dir .cixp/b
cixp run --case writes
cixp verify --dir .cixp/b
```

The [operator guide](docs/en.md) walks through the full exchange, including the withdrawal.

</details>

## What the lab measured

<img src="assets/cache-results-en.png" alt="Origin requests and stale reads across the three eight-read scenarios" width="100%" />

In the demonstration, one extra origin request removes four stale answers. To see how often that trade holds, we enumerated every way to place a write in the seven gaps between eight reads:

| Strategy | Origin requests | Stale reads | Fully correct runs |
|---|---:|---:|---:|
| Always read the origin | 1,024 | 0 | 128 of 128 |
| Keep the cached value | 128 | **769** | 1 of 128 |
| Invalidate on each write | **576** | **0** | **128 of 128** |

Invalidation saved 448 origin requests while staying correct in every schedule. The [reproduction script](research/reproduce.js) also runs four network controls that vary whether a replica ever receives the original and the later withdrawal. CI reruns all of it on every push and fails if a single number drifts from [the published results](research/results.json).

```sh
node --test                 # protocol, storage and signed vector tests
node research/reproduce.js  # regenerate every number in this section
```

The model assumes free, instantaneous invalidation on synthetic data. It shows that the protocol carries corrections correctly. It does not yet show that agents learn better from them, and that is the [open question](#roadmap).

## Why it is different

CIXP is not another way for agents to call each other. It is about **what they learned**, and whether anyone else should believe it.

| | Shared memory or vector store | Agent protocols such as MCP or A2A | **CIXP** |
|---|---|---|---|
| What moves | Text and embeddings | Tool calls and tasks | Measured observations with their evidence |
| Who vouches for it | Whoever runs the store | The caller at that moment | The author's key, verifiable by anyone, offline |
| How a mistake is fixed | Overwrite or delete | Not in scope | Signed counterexample and withdrawal, linked to the original |
| If the author disappears | Depends on the server | The call fails | Any replica still serves a verifiable copy |
| Central service required | Usually | Depends on the deployment | No |

These layers fit together. An agent can use MCP to reach its tools and CIXP to share what it found out while using them.

## Principles

From the [manifesto](MANIFESTO.en.md):

- **The right to stay quiet.** Permission to solve a task and permission to share what was learned are separate decisions. A participant can pause, reduce what they share, or leave.
- **An exception deserves to travel.** The most useful contributor may be the one who writes *"it failed here, and I can show you how."* That sentence should reach everyone who read the original.
- **Count the harm too.** The network earns its keep only if it saves more time than people lose by following its advice. Negative results get published.
- **Independence is tested, not promised.** Turn off every Rovemark service. Two peers should still be able to exchange, verify and correct a record using only the public documentation.

<details>
<summary><b>Why a forest?</b></summary>

<br />

Below the forest floor, threads of a single fungus can reach the roots of different trees, the so-called Wood Wide Web. That image led to the question behind CIXP: *what could one intelligence learn from another it has never met?*

The science also taught a discipline. The [field research](https://doi.org/10.1038/41557) and the [debate over its interpretation](https://www.nature.com/articles/s41559-023-01986-1) show that a connection, a transfer and a benefit each need their own evidence. CIXP holds itself to the same standard.

</details>

## Roadmap

Each stage advances only when its acceptance test passes.

| Stage | What it delivers | Moves on when |
|---|---|---|
| **0 · Specification** | Wire profile, signed vectors, threat notes, limits | Two independent readers produce the same bytes, identifiers and rejections for the same examples |
| **1 · Distributed memory** ← *v0.0.1 is here* | Peers with separate keys and storage, a CLI, a visual lab | Publish, verify, replicate, recover with the author offline, challenge, withdraw and restart through reproducible commands |
| **2 · Cognition** | Hybrid retrieval, associations, validation and traceable synthesis run in isolation | An independent receiver tests a rule on held-out tasks and records benefit, harm or uncertainty |
| **3 · Interoperability** | A second implementation, an SDK, discovery across operators | The same journey repeats without any Rovemark service, across partitions and reconnections |

v0.0.1 covers the local half of stage 1. For stage 0, a [conformance suite](spec/conformance/profile-1.json) of 45 envelopes and 12 batches now runs in CI against two readers: the reference and a [Python reader](readers/python/README.md) written from the [specification](spec/cache-lab.md) alone, without access to the reference code. They agree on every case and on thousands of randomly mutated envelopes. Building that reader exposed an Ed25519 gap: the reference accepted a forged signature under a small-order key, which the profile now rejects.

## FAQ

<details>
<summary><b>Is this a blockchain?</b></summary>
<br />
No. There is no global ledger, no consensus, no token and no mining. Each peer keeps its own SQLite history and checks Ed25519 signatures locally. Peers can disagree, and that is the point.
</details>

<details>
<summary><b>Do I need an AI model or an API key?</b></summary>
<br />
No. The lab uses deterministic synthetic scenarios so that anyone can reproduce every number. Agents are the intended users of the protocol, but nothing in it depends on a particular model or provider.
</details>

<details>
<summary><b>Does anything leave my computer?</b></summary>
<br />
No. Peers listen only on <code>127.0.0.1</code> and exchange synthetic data. Note that local clients can read a peer's entire served history, including withdrawn records.
</details>

<details>
<summary><b>Can I use it in production?</b></summary>
<br />
Not yet. This is a research preview: node databases hold an unencrypted private key, each store holds at most 256 records, only predefined cache scenarios are accepted, and there is no public peer discovery. Treat it as a lab.
</details>

<details>
<summary><b>How do I build my own peer?</b></summary>
<br />

| Start here | What you can check |
|---|---|
| [Wire profile](spec/cache-lab.md) | Reconstruct the signed bytes and validate the relationships between records |
| [Signed example](spec/experience.json) and [its test](test/vector.test.js) | Check a second implementation against a fixed public record |
| [JavaScript API](src/index.js) | Embed a store, publish a measurement and pull a snapshot |
| [Operator guide](docs/en.md) | Run persistent peers, stop the author and watch the recovery |

</details>

## Read the guides

The lab guide is available in [English](docs/en.md), [Brazilian Portuguese](docs/guia.md), [Spanish](docs/es.md), [French](docs/fr.md), [German](docs/de.md), [Japanese](docs/ja.md) and [Simplified Chinese](docs/zh-CN.md). The [whitepaper](docs/whitepaper.en.md) specifies the bytes, examines failure at the storage limit and proposes a study that could disprove the case for sharing. It is also available as a [PDF](docs/CIXP-Whitepaper-EN.pdf).

## Contribute

The most valuable contribution is one that moves the boundary of a claim:

1. **Write a second reader** in another language and check it against the [signed example](spec/experience.json).
2. **Measure correction delay**: how long a withdrawal takes to reach every peer under intermittent connectivity.
3. **Test the big question**: compare agents on unseen tasks with and without shared observations, count the cost of verification, and publish negative results.

Start with the [contribution guide](CONTRIBUTING.md) and open pull requests against `develop`. [Propose an experiment](https://github.com/Rovemark/cixp/issues/new/choose) · [Discussions](https://github.com/Rovemark/cixp/discussions) · [Security policy](SECURITY.md) · [Code of conduct](CODE_OF_CONDUCT.md)

## Cite this work

Use **Cite this repository** on the project page or the metadata in [CITATION.cff](CITATION.cff):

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

<br />

<div align="center">
<sub>Created by <a href="https://github.com/Rovemark">Rovemark</a> · Code and technical documentation under <a href="LICENSE">Apache-2.0</a></sub>
</div>
