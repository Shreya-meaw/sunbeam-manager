"""EMAIL engine stub — wire HIBP + dnspython MX + disposable list here."""
import hashlib
import json
from datetime import datetime, timezone


def _sha(s: str) -> str:
    return hashlib.sha256(s.encode()).hexdigest()


async def run_email(email: str) -> dict:
    # TODO: httpx GET https://haveibeenpwned.com/api/v3/breachedaccount/{email}
    #       header `hibp-api-key`
    # TODO: dns.resolver.resolve(domain, "MX")
    # TODO: check disposable-domain blocklist

    breaches: list[str] = []
    score = len(breaches) * 25
    payload = json.dumps({"email": email, "breaches": breaches})
    now = datetime.now(timezone.utc).isoformat()

    return {
        "input": email,
        "inputType": "email",
        "score": score,
        "level": "high" if score >= 70 else "medium" if score >= 40 else "low",
        "explanation": f"Found in {len(breaches)} breach(es)." if breaches else "No known breaches.",
        "findings": [
            {"id": f"em-{i}", "title": f"Breach: {b}", "severity": 60, "category": "breach"}
            for i, b in enumerate(breaches)
        ],
        "evidence": [{
            "timestamp": now, "label": "Breach lookup",
            "payload": payload, "sha256": _sha(payload),
        }],
        "sources": [],
        "generatedAt": now,
        "engineVersion": "email/1.0.0",
    }
