# CIXP cache lab · wire profile 1

Status: experimental. Software release 0.0.1. The protocol identifier is `cixp/cache-lab/1`. Changes to signed semantics require a new identifier.

## Transport

Explicit pull from a known port on IPv4 loopback. A server accepts only `GET /v1/units` with a matching numeric Host and no Origin. The response is a JSON object with `protocol` and `units`. A full snapshot carries up to 256 envelopes in ascending ID order, including withdrawals. A receiver accepts arbitrary ordering, validates the batch and commits its union with local state in one SQLite transaction. Replays are idempotent. An invalid relation or a union exceeding 256 IDs aborts the entire import. The pull client rejects redirects, times out after five seconds and limits the decoded body to 262144 bytes.

## Signed records

The envelope has exactly three fields: `id`, `body`, `signature`. The body below illustrates the canonical order, with a placeholder for the author's Ed25519 public key.

```json
{
  "protocol": "cixp/cache-lab/1",
  "kind": "experience",
  "author": "<unpadded base64url of 32 public bytes>",
  "target": null,
  "scenario": "reads",
  "evidence": { "baselineReads": 8, "originReads": 1, "staleReads": 0 }
}
```

1. Reconstruct the body with exactly the shown field order, including the nested evidence order. Strings use the fixed ASCII vocabulary or the prescribed identifier encodings. Integers use decimal notation. Serialize compact UTF-8 JSON without spaces, escaped slashes or a trailing newline.
2. Prefix the bytes with the ASCII protocol identifier followed by one zero byte. Compute SHA-256 over the resulting bytes. The ID is the 64-character lowercase hexadecimal digest.
3. Sign the same prefixed bytes directly with Ed25519. Encode the 64-byte signature as unpadded base64url. The author field is the public JWK x value.
4. On receipt, recompute the evidence, require the exact schema, reconstruct the signed bytes and check ID, signature and relations. Inputs are checked after JSON parsing. The receiver stores only validated envelopes.

### Reference vector

[experience.json](experience.json) contains a complete, publicly verifiable envelope. Reconstruct the bytes and expect the digest `6e37c70ab6e9ebf3173763092d43fb15bdfe5cc7347ac958e30d8d1ea119f360`. The [conformance test](../test/vector.test.js) checks field reordering, changed evidence and a bad signature. The fixture contains only the public key.

## Semantics

| Kind | Target | Scenario and evidence |
|---|---|---|
| experience | null | One case and its measured values |
| evaluation | Existing experience ID | One case and its measured values |
| retraction | Existing experience or evaluation by the same author | Both null |

Start with origin value 1 and an empty cache. Read the same key eight times. For writes and invalidated, increment the origin just before read five. Only invalidated clears the cache then. On each miss, fetch the current value. Count origin fetches and compare every returned value with the current origin.

| Scenario | Baseline reads | Origin reads | Stale reads |
|---|---:|---:|---:|
| reads | 8 | 1 | 0 |
| writes | 8 | 1 | 4 |
| invalidated | 8 | 2 | 0 |

The same author and inputs always yield the same ID. Repeat observations from a key collapse into one record. A withdrawal marks only its direct target. A historical evaluation can still reference a withdrawn experience. Local views can be stale until the next successful pull. Withdrawing a record preserves existing bytes and history.

## Trust boundaries

Run on a trusted development machine with synthetic data. Anyone able to reach the local port can obtain the entire shared history. Private keys are stored unencrypted in the node database. Use a private directory per node and the operating system's file permissions. Keep the database out of source control and backups shared with others.

A signature identifies a key. Multiple keys can belong to one operator. Peer discovery, remote authentication, encryption, arbitrary payloads, cross-user isolation and automated execution of received code are outside this profile. The CLI runs only the built-in deterministic experiment. No account, central registry or model provider participates.
