/* =============================================================================
 * OSINT — IMAGE ENGINE (real backend)
 * -----------------------------------------------------------------------------
 * The image is ALWAYS uploaded to your backend first — never sent directly to
 * any third-party API from the browser. The backend handles:
 *   • Google Vision SafeSearch + label detection
 *   • Server-side EXIF extraction + GPS scrubbing
 *   • Reverse-image-search proxy
 *
 * Transport: base64-in-JSON (per project decision).
 *
 * No fallback — see _shared/apiClient.ts.
 * =========================================================================== */

import type { OsintReport } from "../_shared/types";
import { analyzeViaBackend, fileToBase64 } from "../_shared/apiClient";

export const runImageEngine = async (input: string | File): Promise<OsintReport> => {
  if (typeof input === "string") {
    // URL-based image — backend will fetch + analyze it.
    return analyzeViaBackend(
      { input, type: "image" },
      { timeoutMs: 60_000, retries: 1 },
    );
  }

  // File upload — encode to base64 then POST.
  const imageBase64 = await fileToBase64(input);
  return analyzeViaBackend(
    {
      imageBase64,
      imageMime: input.type || "application/octet-stream",
      imageName: input.name,
      type: "image",
    },
    { timeoutMs: 60_000, retries: 1 },
  );
};
