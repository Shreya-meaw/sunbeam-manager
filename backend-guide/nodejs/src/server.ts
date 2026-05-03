/**
 * Express bootstrap for the OSINT backend.
 *
 *   POST /api/osint/analyze   ← only endpoint the frontend calls
 *   GET  /healthz             ← liveness probe
 */
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { analyzeHandler } from "./analyze.js";

const app = express();

app.use(
  cors({
    origin: process.env.ALLOWED_ORIGIN ?? "*",
    methods: ["POST", "GET", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// 10 MB to comfortably hold base64-encoded images.
app.use(express.json({ limit: "10mb" }));

// Per-IP rate limit. Tighten in production.
app.use(
  "/api/",
  rateLimit({ windowMs: 60_000, max: 30, standardHeaders: true, legacyHeaders: false }),
);

// Replace this with real JWT verification in production.
app.use("/api/", (req, res, next) => {
  const auth = req.header("authorization");
  if (!auth?.startsWith("Bearer ")) {
    // Allow anonymous in dev — tighten as needed.
    return next();
  }
  // const token = auth.slice("Bearer ".length);
  // verifyJwt(token) || res.status(401).json({ error: "Invalid token" });
  next();
});

app.get("/healthz", (_req, res) => res.json({ ok: true }));
app.post("/api/osint/analyze", analyzeHandler);

const port = Number(process.env.PORT ?? 8080);
app.listen(port, () => console.log(`OSINT backend on :${port}`));
