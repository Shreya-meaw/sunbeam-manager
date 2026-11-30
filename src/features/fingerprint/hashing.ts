/** SHA-256 of raw bytes, hex encoded. */
export async function sha256Hex(buf: ArrayBuffer): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** dHash from a 9x8 grayscale grid (72 values, row-major). Returns 16-char hex (64 bits). */
export function dHashFromGray(gray: number[]): string {
  if (gray.length !== 72) throw new Error("expected 9x8 grid");
  let bits = "";
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits += gray[y * 9 + x] < gray[y * 9 + x + 1] ? "1" : "0";
  let hex = "";
  for (let i = 0; i < 64; i += 4) hex += parseInt(bits.slice(i, i + 4), 2).toString(16);
  return hex;
}

export function hammingHex(a: string, b: string): number {
  let d = 0;
  for (let i = 0; i < a.length; i++) {
    let x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    while (x) { d += x & 1; x >>= 1; }
  }
  return d;
}

/** Similarity verdict from Hamming distance of 64-bit dHashes. */
export function similarityVerdict(distance: number): "identical" | "very similar" | "similar" | "different" {
  if (distance === 0) return "identical";
  if (distance <= 5) return "very similar";
  if (distance <= 10) return "similar";
  return "different";
}

export async function perceptualHash(file: File): Promise<string | null> {
  if (!file.type.startsWith("image/")) return null;
  const bmp = await createImageBitmap(file);
  const c = document.createElement("canvas");
  c.width = 9; c.height = 8;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(bmp, 0, 0, 9, 8);
  const px = ctx.getImageData(0, 0, 9, 8).data;
  const gray: number[] = [];
  for (let i = 0; i < px.length; i += 4) gray.push(0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]);
  return dHashFromGray(gray);
}
