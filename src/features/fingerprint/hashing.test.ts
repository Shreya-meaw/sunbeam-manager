import { describe, it, expect } from "vitest";
import { sha256Hex, dHashFromGray, hammingHex, similarityVerdict } from "./hashing";

describe("fingerprint hashing", () => {
  it("sha256 of 'abc' matches known digest", async () => {
    const h = await sha256Hex(new TextEncoder().encode("abc").buffer as ArrayBuffer);
    expect(h).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });
  it("increasing rows give all-ones dHash", () => {
    const g = Array.from({ length: 72 }, (_, i) => i % 9);
    expect(dHashFromGray(g)).toBe("ffffffffffffffff");
  });
  it("hamming distance and verdict", () => {
    expect(hammingHex("ff00", "ff01")).toBe(1);
    expect(similarityVerdict(0)).toBe("identical");
    expect(similarityVerdict(4)).toBe("very similar");
    expect(similarityVerdict(20)).toBe("different");
  });
});
