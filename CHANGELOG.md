# CIXP Node v0.0.1

First experimental release of the Collective Intelligence Exchange Protocol by Rovemark.

- Run `cixp demo` for a three-process cache experiment with offline recovery, counterexamples and author withdrawal.
- Create persistent identities, sign observations, replicate verified snapshots and query local history from the CLI or JavaScript.
- Reproduce the wire format with [cache lab profile 1](https://github.com/Rovemark/cixp/blob/v0.0.1/spec/cache-lab.md).

## Install

Download the tarball and SHA256SUMS, verify the digest, then use Node.js 22.13+ with built-in SQLite.

```sh
npm install -g ./rovemark-cixp-0.0.1.tgz
cixp demo
```

This preview is limited to loopback and predefined synthetic cases. Treat the node directory as private. The entire served history is readable by local clients.

[Guia em português](https://github.com/Rovemark/cixp/blob/v0.0.1/README.pt-BR.md) · [Apache License 2.0](https://github.com/Rovemark/cixp/blob/v0.0.1/LICENSE)
