/**
 * Dispatcher — receives every OSINT request and routes to the right engine.
 * Always returns an `OsintReport` (see ../../CONTRACT.md).
 */
import type { Request, Response } from "express";
import { runUsername } from "./engines/username.js";
import { runEmail } from "./engines/email.js";
import { runUrl } from "./engines/url.js";
import { runPhone } from "./engines/phone.js";
import { runImage } from "./engines/image.js";

export type OsintInputType = "username" | "email" | "image" | "url" | "phone" | "unknown";

export interface AnalyzeRequest {
  input?: string;
  imageBase64?: string;
  imageMime?: string;
  imageName?: string;
  type?: OsintInputType;
}

export const analyzeHandler = async (req: Request, res: Response) => {
  try {
    const body = req.body as AnalyzeRequest;
    if (!body || (!body.input && !body.imageBase64)) {
      return res.status(400).json({ error: "Provide `input` or `imageBase64`." });
    }
    const type = body.type ?? detect(body.input ?? "");

    switch (type) {
      case "username": return res.json(await runUsername(body.input!));
      case "email":    return res.json(await runEmail(body.input!));
      case "url":      return res.json(await runUrl(body.input!));
      case "phone":    return res.json(await runPhone(body.input!));
      case "image":    return res.json(await runImage(body));
      default:         return res.status(400).json({ error: "Could not detect input type." });
    }
  } catch (err) {
    console.error("analyze failed", err);
    return res.status(500).json({ error: (err as Error).message });
  }
};

const detect = (s: string): OsintInputType => {
  if (/^https?:\/\//i.test(s)) return "url";
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return "email";
  if (/^\+?[\d\s-]{7,15}$/.test(s)) return "phone";
  if (/^[a-z0-9._-]{2,32}$/i.test(s)) return "username";
  return "unknown";
};
