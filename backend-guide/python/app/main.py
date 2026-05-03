"""
FastAPI bootstrap for the OSINT backend.

  POST /api/osint/analyze   ← only endpoint the frontend calls
  GET  /healthz             ← liveness probe
"""
import os

from dotenv import load_dotenv
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware

from .analyze import analyze

load_dotenv()

app = FastAPI(title="OSINT Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("ALLOWED_ORIGIN", "*")],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

limiter = Limiter(key_func=get_remote_address, default_limits=["30/minute"])
app.state.limiter = limiter
app.add_middleware(SlowAPIMiddleware)


@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(_req: Request, _exc: RateLimitExceeded):
    raise HTTPException(status_code=429, detail="Rate limit exceeded")


@app.get("/healthz")
async def healthz():
    return {"ok": True}


@app.post("/api/osint/analyze")
async def analyze_endpoint(request: Request):
    body = await request.json()

    # Replace this placeholder with real JWT verification in production.
    auth = request.headers.get("authorization", "")
    if auth and not auth.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    return await analyze(body)
