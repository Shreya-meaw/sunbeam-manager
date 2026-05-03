"""
USERNAME engine — probe N platforms in parallel.
Replace PLATFORMS with your real list (~30 entries is a good baseline).
"""
import asyncio
import hashlib
import json
from datetime import datetime, timezone

import httpx

PLATFORMS = [
    ("GitHub",    "https://github.com/{}"),
    ("Twitter",   "https://twitter.com/{}"),
    ("Instagram", "https://instagram.com/{}"),
    ("Reddit",    "https://reddit.com/user/{}"),
    # ...add more
]


def _sha(s: str) -> str:
    return hashlib.sha256(s.encode()).hexdigest()


async def _probe(client: httpx.AsyncClient, name: str, url: str):
    try:
        r = await client.head(url, follow_redirects=True, timeout=8.0)
        return {"name": name, "url": url, "found": r.status_code == 200}
    except Exception:
        return {"name": name, "url": url, "found": False}


async def run_username(username: str) -> dict:
    async with httpx.AsyncClient() as client:
        results = await asyncio.gather(*[
            _probe(client, name, tpl.format(username)) for name, tpl in PLATFORMS
        ])

    hits = [r for r in results if r["found"]]
    score = min(100, len(hits) * 8)
    payload = json.dumps(hits)
    now = datetime.now(timezone.utc).isoformat()

    return {
        "input": username,
        "inputType": "username",
        "score": score,
        "level": "high" if score >= 70 else "medium" if score >= 40 else "low",
        "explanation": f"Found {len(hits)} matching account(s) across {len(PLATFORMS)} platforms.",
        "findings": [
            {
                "id": f"un-{i}",
                "title": f"Account on {h['name']}",
                "severity": 30,
                "source": h["url"],
                "category": "footprint",
            }
            for i, h in enumerate(hits)
        ],
        "evidence": [{
            "timestamp": now,
            "label": "Username probe results",
            "payload": payload,
            "sha256": _sha(payload),
        }],
        "sources": [h["url"] for h in hits],
        "generatedAt": now,
        "engineVersion": "username/1.0.0",
    }
