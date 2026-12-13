# Unreleased

- Security: the reference reader rejects author keys of small order. Before this change, anyone could produce a valid signature under such a key without holding a secret. The profile now also fixes the cofactorless Ed25519 equation and the canonical key encoding, so every reader reaches the same verdict.
- [Conformance suite](spec/conformance/profile-1.json) for `cixp/cache-lab/1` with 45 envelopes and 12 batches, regenerated and checked by `node scripts/conformance-vectors.js --check`.
- [Python reader](readers/python/README.md), standard library only, written from the specification without access to the reference code. CI runs it against the suite, and `node scripts/differential.js` compares both readers on randomly mutated envelopes.

# CIXP Node v0.0.1

First experimental release of the Collective Intelligence Exchange Protocol by Rovemark.

- Run `cixp demo` for a three-process cache experiment with offline recovery, counterexamples and author withdrawal.
- Create persistent identities, sign observations, replicate verified snapshots and query local history from the CLI or JavaScript.
- Reproduce the wire format with [cache lab profile 1](https://github.com/Rovemark/cixp/blob/v0.0.1/spec/cache-lab.md).

## Research companion · edition 2

The multilingual ZIP attached to v0.0.1 adds the local web panel, seven guides, two reproducible experiments, a signed test vector and the expanded whitepaper and manifesto. The original tag and CLI archive retain their published contents. See the [release notes](https://github.com/Rovemark/cixp/releases/tag/v0.0.1) for the exact companion revision and checksums.

## Install

Download the tarball and SHA256SUMS, verify the digest, then use Node.js 22.13+ with built-in SQLite.

```sh
npm install -g ./rovemark-cixp-0.0.1.tgz
cixp demo
```

This preview is limited to loopback and predefined synthetic cases. Treat the node directory as private. The entire served history is readable by local clients.

[Guia em português](https://github.com/Rovemark/cixp/blob/v0.0.1/README.pt-BR.md) · [Apache License 2.0](https://github.com/Rovemark/cixp/blob/v0.0.1/LICENSE)
