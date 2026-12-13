# CIXP cache lab reader

This offline reader verifies signed `cixp/cache-lab/1` envelopes and checks batch
relations using Python 3.9+ and its standard library only. It was written from
the specification and the conformance suite without reading the reference
implementation.

Run both commands from the folder containing `spec/` and `readers/`.

```sh
python3 readers/python/cixp_reader.py verify spec/experience.json
python3 readers/python/cixp_reader.py conformance spec/conformance/profile-1.json
```

`verify` prints the record ID or an error. `conformance` reports each mismatch
and prints the totals. Both commands exit with status 0 on success and 1 on
validation failure.

For parsed JSON, `verify_envelope(obj)` returns the ID and signed bytes.
`check_batch(state, incoming)` returns the set of withdrawn IDs in the union.
They raise `InvalidEnvelope` and `InvalidBatch`, respectively.
