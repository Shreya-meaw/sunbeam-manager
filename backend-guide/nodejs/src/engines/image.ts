/**
 * IMAGE engine stub — Vision API + EXIF.
 *
 * The frontend sends `imageBase64` (no `data:` prefix) plus `imageMime`.
 * Decode in memory only — never write to disk.
 */
import { createHash } from "node:crypto";

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

interface ImageBody {
  input?: string;          // when scanning a remote image URL
  imageBase64?: string;
  imageMime?: string;
  imageName?: string;
}

export const runImage = async (body: ImageBody) => {
  // const buf = body.imageBase64 ? Buffer.from(body.imageBase64, "base64") : null;
  // TODO: POST to Vision API SafeSearch + label detection
  // TODO: parse EXIF with `exifr` and STRIP GPS before returning

  const payload = JSON.stringify({
    name: body.imageName ?? null,
    mime: body.imageMime ?? null,
    sourceUrl: body.input ?? null,
  });

  return {
    input: body.input ?? body.imageName ?? "image",
    inputType: "image" as const,
    score: 0,
    level: "low" as const,
    explanation: "Image analysis not yet wired.",
    findings: [],
    evidence: [{
      timestamp: new Date().toISOString(),
      label: "Image upload metadata",
      payload, sha256: sha(payload),
    }],
    sources: [],
    generatedAt: new Date().toISOString(),
    engineVersion: "image/1.0.0",
  };
};
