"""PHONE engine stub — Numverify (or `phonenumbers`)."""
import hashlib
import json
from datetime import datetime, timezone


def _sha(s: str) -> str:
    return hashlib.sha256(s.encode()).hexdigest()


async def run_phone(phone: str) -> dict:
    # TODO: httpx GET http://apilayer.net/api/validate?access_key=...&number=...
    payload = json.dumps({"phone": phone})
    now = datetime.now(timezone.utc).isoformat()

    return {
        "input": phone,
        "inputType": "phone",
        "score": 0,
        "level": "low",
        "explanation": "Phone metadata lookup not yet wired.",
        "findings": [],
        "evidence": [{
            "timestamp": now, "label": "Phone lookup",
            "payload": payload, "sha256": _sha(payload),
        }],
        "sources": [],
        "generatedAt": now,
        "engineVersion": "phone/1.0.0",
    }
