"""
Dispatcher — receives every OSINT request and routes to the right engine.
Always returns an OsintReport (see ../../CONTRACT.md).
"""
import re
from fastapi import HTTPException

from .engines.username import run_username
from .engines.email import run_email
from .engines.url import run_url
from .engines.phone import run_phone
from .engines.image import run_image


def detect(s: str) -> str:
    if re.match(r"^https?://", s, re.I):
        return "url"
    if re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", s):
        return "email"
    if re.match(r"^\+?[\d\s-]{7,15}$", s):
        return "phone"
    if re.match(r"^[a-z0-9._-]{2,32}$", s, re.I):
        return "username"
    return "unknown"


async def analyze(body: dict) -> dict:
    if not body or (not body.get("input") and not body.get("imageBase64")):
        raise HTTPException(400, "Provide `input` or `imageBase64`.")

    typ = body.get("type") or detect(body.get("input", ""))

    if typ == "username":
        return await run_username(body["input"])
    if typ == "email":
        return await run_email(body["input"])
    if typ == "url":
        return await run_url(body["input"])
    if typ == "phone":
        return await run_phone(body["input"])
    if typ == "image":
        return await run_image(body)

    raise HTTPException(400, "Could not detect input type.")
