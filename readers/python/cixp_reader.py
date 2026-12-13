"""Independent, offline reader for cixp/cache-lab/1."""

import argparse
import base64
import hashlib
import json
import re
from itertools import chain
from pathlib import Path


PROTOCOL = "cixp/cache-lab/1"
MAX_IDS = 256


class InvalidEnvelope(ValueError):
    """An envelope failed parsing, validation or signature verification."""


class InvalidBatch(ValueError):
    """The proposed union of records is invalid."""


# Ed25519 points use extended Edwards coordinates (X, Y, Z, T),
# with x = X/Z, y = Y/Z and T = XY/Z, all modulo P.
P = 2**255 - 19
L = 2**252 + 27742317777372353535851937790883648493
D = -121665 * pow(121666, -1, P) % P
SQRT_MINUS_ONE = pow(2, (P - 1) // 4, P)
IDENTITY = (0, 1, 1, 0)


def _decode_point(encoded):
    bits = int.from_bytes(encoded, "little")
    sign = bits >> 255
    y = bits & (2**255 - 1)
    if y >= P:
        raise InvalidEnvelope("noncanonical point")

    # Recover x from x^2 = (y^2 - 1) / (d*y^2 + 1).
    y2 = y * y % P
    x2 = (y2 - 1) * pow(D * y2 + 1, -1, P) % P
    x = pow(x2, (P + 3) // 8, P)
    if x * x % P != x2:
        x = x * SQRT_MINUS_ONE % P
    if x * x % P != x2:
        raise InvalidEnvelope("point off curve")
    if x == 0 and sign:
        raise InvalidEnvelope("invalid sign for zero")
    if x & 1 != sign:
        x = P - x
    return x, y, 1, x * y % P


def _encode_point(point):
    x, y, z, _ = point
    inverse_z = pow(z, -1, P)
    x = x * inverse_z % P
    y = y * inverse_z % P
    return (y | ((x & 1) << 255)).to_bytes(32, "little")


# The base point has y = 4/5 and even x.
BASE = _decode_point((4 * pow(5, -1, P) % P).to_bytes(32, "little"))


def _add(left, right):
    x1, y1, z1, t1 = left
    x2, y2, z2, t2 = right
    a = (y1 - x1) * (y2 - x2) % P
    b = (y1 + x1) * (y2 + x2) % P
    c = 2 * D * t1 * t2 % P
    d = 2 * z1 * z2 % P
    e, f, g, h = b - a, d - c, d + c, b + a
    return e * f % P, g * h % P, f * g % P, e * h % P


def _multiply(scalar, point):
    result = IDENTITY
    while scalar:
        if scalar & 1:
            result = _add(result, point)
        point = _add(point, point)
        scalar >>= 1
    return result


def _verify_ed25519(public_key, signature, message):
    encoded_r = signature[:32]
    s = int.from_bytes(signature[32:], "little")
    if s >= L:
        raise InvalidEnvelope("signature scalar out of range")
    a = _decode_point(public_key)
    # Exactly the eight small-order keys satisfy [8]A = identity.
    x8, y8, z8, _ = _multiply(8, a)
    if x8 == 0 and y8 == z8:
        raise InvalidEnvelope("small-order author key")

    digest = hashlib.sha512(encoded_r + public_key + message).digest()
    k = int.from_bytes(digest, "little") % L

    # Negating an Edwards point changes the signs of X and T.
    x, y, z, t = _multiply(k, a)
    expected_r = _add(_multiply(s, BASE), (-x, y, z, -t))
    if _encode_point(expected_r) != encoded_r:
        raise InvalidEnvelope("bad signature")


def _decode_base64url(value, size, field):
    length = (size * 8 + 5) // 6
    if (type(value) is not str or len(value) != length
            or not re.fullmatch(r"[A-Za-z0-9_-]+", value)):
        raise InvalidEnvelope("invalid " + field)
    decoded = base64.urlsafe_b64decode(value + "=" * (-length % 4))
    # Round-trip to check the otherwise ignored bits of the final digit.
    if base64.urlsafe_b64encode(decoded).rstrip(b"=") != value.encode("ascii"):
        raise InvalidEnvelope("noncanonical " + field)
    return decoded


def _check_id(value, field):
    if type(value) is not str or not re.fullmatch(r"[0-9a-f]{64}", value):
        raise InvalidEnvelope("invalid " + field)


def _check_fields(obj, fields, label):
    if type(obj) is not dict or obj.keys() != fields:
        raise InvalidEnvelope("invalid " + label + " fields")


def _experiment(scenario):
    origin = 1
    cached = None
    fetches = stale = 0
    for read in range(1, 9):
        if read == 5 and scenario != "reads":
            origin += 1
            if scenario == "invalidated":
                cached = None
        if cached is None:
            cached = origin
            fetches += 1
        if cached != origin:
            stale += 1
    return {"baselineReads": 8, "originReads": fetches, "staleReads": stale}


def _canonical_evidence(scenario, evidence):
    if scenario not in ("reads", "writes", "invalidated"):
        raise InvalidEnvelope("invalid scenario")
    expected = _experiment(scenario)
    _check_fields(evidence, expected.keys(), "evidence")
    for field, count in expected.items():
        value = evidence[field]
        if type(value) not in (int, float) or value != count:
            raise InvalidEnvelope("invalid " + field)
    return expected


BODY_FIELDS = ("protocol", "kind", "author", "target", "scenario", "evidence")


def _canonical_body(body):
    _check_fields(body, set(BODY_FIELDS), "body")
    if body["protocol"] != PROTOCOL:
        raise InvalidEnvelope("wrong protocol")
    target = body["target"]
    if target is not None:
        _check_id(target, "target")
    scenario = body["scenario"]
    if scenario is None:
        if target is None or body["evidence"] is not None:
            raise InvalidEnvelope("invalid retraction")
        kind = "retraction"
        evidence = None
    else:
        kind = "experience" if target is None else "evaluation"
        evidence = _canonical_evidence(scenario, body["evidence"])
    if body["kind"] != kind:
        raise InvalidEnvelope("inconsistent kind")
    canonical = {field: body[field] for field in BODY_FIELDS}
    canonical["evidence"] = evidence
    return canonical


def verify_envelope(obj):
    """Return (ID, signed bytes) for one envelope, without resolving targets."""
    _check_fields(obj, {"id", "body", "signature"}, "envelope")
    _check_id(obj["id"], "id")
    body = _canonical_body(obj["body"])
    key = _decode_base64url(body["author"], 32, "author")
    signature = _decode_base64url(obj["signature"], 64, "signature")
    data = json.dumps(body, separators=(",", ":")).encode("utf-8")
    signed = PROTOCOL.encode("ascii") + b"\x00" + data
    record_id = hashlib.sha256(signed).hexdigest()
    if record_id != obj["id"]:
        raise InvalidEnvelope("ID mismatch")
    _verify_ed25519(key, signature, signed)
    return record_id, signed


def check_batch(state, incoming):
    """Validate the entire union without mutating either list."""
    if type(state) is not list or type(incoming) is not list:
        raise InvalidBatch("expected two lists")
    records = {}
    for obj in chain(state, incoming):
        # Validate even replays: a bad signature must not hide behind a good ID.
        try:
            record_id, _ = verify_envelope(obj)
        except InvalidEnvelope as exc:
            raise InvalidBatch(str(exc)) from exc
        records[record_id] = obj["body"]
        if len(records) > MAX_IDS:
            raise InvalidBatch("too many IDs")

    withdrawn = set()
    for body in records.values():
        target = body["target"]
        if target is None:
            continue
        if target not in records:
            raise InvalidBatch("missing target")
        other = records[target]
        if other["kind"] == "retraction":
            raise InvalidBatch("cannot target a retraction")
        if body["kind"] == "evaluation":
            if other["kind"] != "experience":
                raise InvalidBatch("evaluation requires an experience")
        else:
            if other["author"] != body["author"]:
                raise InvalidBatch("retraction author mismatch")
            withdrawn.add(target)
    return withdrawn


def _reject_constant(token):
    raise InvalidEnvelope("invalid JSON number " + token)


def _parse_json(text):
    try:
        return json.loads(text, parse_constant=_reject_constant)
    except InvalidEnvelope:
        raise
    except (ValueError, RecursionError) as exc:
        raise InvalidEnvelope("invalid JSON") from exc


def _case_envelope(case):
    return _parse_json(case["json"]) if "json" in case else case["envelope"]


def _test_unit(case):
    try:
        record_id, signed = verify_envelope(_case_envelope(case))
    except InvalidEnvelope as exc:
        return f"unexpected rejection: {exc}" if case["valid"] else None
    if not case["valid"]:
        return "unexpected acceptance"
    if record_id != case["id"]:
        return "wrong ID"
    if signed.hex() != case["signedBytes"]:
        return "wrong signedBytes"
    return None


def _test_batch(case, units):
    try:
        state = [_case_envelope(units[name]) for name in case["state"]]
        incoming = [_case_envelope(units[name]) for name in case["incoming"]]
        withdrawn = check_batch(state, incoming)
    except (InvalidEnvelope, InvalidBatch) as exc:
        return f"unexpected rejection: {exc}" if case["valid"] else None
    if not case["valid"]:
        return "unexpected acceptance"
    expected = {units[name]["id"] for name in case["withdrawn"]}
    if withdrawn != expected:
        return "wrong withdrawn set"
    return None


def _run_cases(cases, label, test, *args):
    passed = 0
    for case in cases:
        try:
            error = test(case, *args)
        except (KeyError, TypeError) as exc:
            error = f"malformed case: {exc}"
        if error is None:
            passed += 1
        else:
            print(f"{label} {case['name']}: {error}")
    return passed


def conformance(suite):
    if suite["profile"] != PROTOCOL:
        raise ValueError("wrong suite profile")
    units = suite["units"]
    batches = suite["batches"]
    by_name = {unit["name"]: unit for unit in units}
    passed_units = _run_cases(units, "envelope", _test_unit)
    passed_batches = _run_cases(batches, "batch", _test_batch, by_name)
    print(f"conformance: {passed_units}/{len(units)} envelopes, "
          f"{passed_batches}/{len(batches)} batches")
    return passed_units == len(units) and passed_batches == len(batches)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=("verify", "conformance"))
    parser.add_argument("file", type=Path)
    args = parser.parse_args()
    try:
        obj = _parse_json(args.file.read_text(encoding="utf-8"))
        if args.command == "verify":
            record_id, _ = verify_envelope(obj)
            print(record_id)
            return 0
        return 0 if conformance(obj) else 1
    except (OSError, ValueError, KeyError, TypeError) as exc:
        print(f"invalid: {exc}")
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
