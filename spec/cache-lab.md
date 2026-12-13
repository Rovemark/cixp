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

### Validation rules

A receiver accepts an envelope only when every rule below holds. Member order in the received JSON never matters, because the receiver rebuilds the canonical body.

- The envelope is a JSON object with exactly the members `id`, `body` and `signature`. The body has exactly the six members shown above, and `evidence` is either null or an object with exactly the three members shown.
- `id` is a string of 64 lowercase hexadecimal characters. `target` is null or a string of the same form.
- The kind follows from the other fields. With `target` null and a scenario, the body is an `experience`. With a target and a scenario, it is an `evaluation`. With a target and `scenario` null, it is a `retraction`, and its `evidence` is null. A target and a scenario that are both null are invalid.
- `scenario` is exactly `reads`, `writes` or `invalidated`, and `evidence` equals the values the receiver computes for it with the experiment described under Semantics.
- Evidence values are compared as numbers after parsing, so `8`, `8.0` and `8e0` are equal. The signed bytes always carry the canonical integer form. Booleans, strings and null are never numbers, even in languages where `true` equals 1.
- `author` and `signature` use the base64url alphabet without padding, and their last character leaves the unused bits at zero. `author` is 43 characters and decodes to a 32-byte Ed25519 public key. `signature` is 86 characters and decodes to 64 bytes.
- The author key decodes as in RFC 8032, section 5.1.3: the y coordinate is below the field prime, the point is on the curve, and x = 0 never comes with the sign bit set. The key is not one of the eight points of small order, whose encodings in hexadecimal are `0100000000000000000000000000000000000000000000000000000000000000`, `ecffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f`, `0000000000000000000000000000000000000000000000000000000000000000`, `0000000000000000000000000000000000000000000000000000000000000080`, `26e8958fc2b227b045c3f489f2ef98f0d5dfac05d3c63339b13802886d53fc05`, `26e8958fc2b227b045c3f489f2ef98f0d5dfac05d3c63339b13802886d53fc85`, `c7176a703d4dd84fba3c0b760d10670f2a2053fa2c39ccc64ec7fd7792ac037a` and `c7176a703d4dd84fba3c0b760d10670f2a2053fa2c39ccc64ec7fd7792ac03fa`. Anyone can produce a valid signature under such a key without a secret.
- The signature is checked with the cofactorless Ed25519 equation over the prefixed bytes. Split it into `R` (the first 32 bytes) and `S` (the last 32, little endian). Reject when `S` is not below the group order `L`. Compute `k` as SHA-512 of `R`, the author key and the prefixed bytes, reduced modulo `L`. Accept only when the canonical encoding of `[S]B - [k]A` equals `R` byte for byte. RFC 8032 also allows a cofactored check, which accepts signatures this profile rejects, so a conforming reader must not use it.
- `id` equals the SHA-256 digest of the prefixed bytes.

A batch is checked after each of its envelopes. The receiver takes the union of local state and the batch, where repeated IDs count once. Every target must be present in that union. An evaluation must target an experience. A retraction must target an experience or an evaluation with the same `author`. Nothing may target a retraction. One failed envelope or relation rejects the whole batch.

### Conformance suite

[conformance/profile-1.json](conformance/profile-1.json) lists envelopes and batches with the outcome every reader must reach. A reader conforms when it accepts exactly the envelopes marked `valid`, reproduces their `id` and hexadecimal `signedBytes`, and reaches each batch outcome, including the set of withdrawn records. A case given as `json` carries raw text, so the reader parses it itself. The keys come from fixed public seeds and exist only for these tests. `node scripts/conformance-vectors.js --check` confirms that the file matches what the reference implementation produces.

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
