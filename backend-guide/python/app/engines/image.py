"""
IMAGE engine stub — Vision API + EXIF.

Frontend sends `imageBase64` (no `data:` prefix) plus `imageMime`.
Decode in memory only — never write to disk.
"""
import hashlib
import json
from datetime import datetime, timezone


def _sha(s: str) -> str:
    return hashlib.sha256(s.encode()).hexdigest()


async def run_image(body: dict) -> dict:
    # import base64
    # raw = base64.b64decode(body["imageBase64"]) if body.get("imageBase64") else None
    # TODO: httpx POST to Google Vision SafeSearch + label detection
    # TODO: parse EXIF with `exifread` and STRIP GPS before returning

    payload = json.dumps({
        "name": body.get("imageName"),
        "mime": body.get("imageMime"),
        "sourceUrl": body.get("input"),
    })
    now = datetime.now(timezone.utc).isoformat()

    return {
        "input": body.get("input") or body.get("imageName") or "image",
        "inputType": "image",
        "score": 0,
        "level": "low",
        "explanation": "Image analysis not yet wired.",
        "findings": [],
        "evidence": [{
            "timestamp": now, "label": "Image upload metadata",
            "payload": payload, "sha256": _sha(payload),
        }],
        "sources": [],
        "generatedAt": now,
        "engineVersion": "image/1.0.0",
    }
