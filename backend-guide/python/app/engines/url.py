"""URL engine stub — Google Safe Browsing + WHOIS + SSL."""
import hashlib
import json
from datetime import datetime, timezone


def _sha(s: str) -> str:
    return hashlib.sha256(s.encode()).hexdigest()


async def run_url(url: str) -> dict:
    # TODO: httpx POST https://safebrowsing.googleapis.com/v4/threatMatches:find
    # TODO: python-whois lookup
    # TODO: ssl.get_server_certificate

    malicious = False
    score = 90 if malicious else 10
    payload = json.dumps({"url": url, "malicious": malicious})
    now = datetime.now(timezone.utc).isoformat()

    return {
        "input": url,
        "inputType": "url",
        "score": score,
        "level": "high" if score >= 70 else "medium" if score >= 40 else "low",
        "explanation": "Flagged by Safe Browsing." if malicious else "No threats detected.",
        "findings": (
            [{"id": "u-0", "title": "Malicious URL", "severity": 90, "category": "malicious"}]
            if malicious else []
        ),
        "evidence": [{
            "timestamp": now, "label": "Safe Browsing lookup",
            "payload": payload, "sha256": _sha(payload),
        }],
        "sources": [url],
        "generatedAt": now,
        "engineVersion": "url/1.0.0",
    }
