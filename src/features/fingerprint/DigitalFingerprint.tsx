import { useState } from "react";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { Fingerprint, Copy, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { sha256Hex, perceptualHash, hammingHex, similarityVerdict } from "./hashing";

type Result = { name: string; size: number; type: string; sha256: string; phash: string | null; at: string };

async function hashFile(file: File): Promise<Result> {
  const sha256 = await sha256Hex(await file.arrayBuffer());
  let phash: string | null = null;
  try { phash = await perceptualHash(file); } catch { phash = null; }
  return { name: file.name, size: file.size, type: file.type || "unknown", sha256, phash, at: new Date().toISOString() };
}

const Slot = ({ label, result, onFile, busy }: { label: string; result: Result | null; onFile: (f: File) => void; busy: boolean }) => (
  <div className="rounded-lg border border-border bg-card p-5 space-y-3">
    <div className="flex items-center justify-between">
      <h3 className="font-semibold">{label}</h3>
      {busy && <Loader2 className="h-4 w-4 animate-spin" />}
    </div>
    <label className="block cursor-pointer rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground hover:bg-muted/40">
      Choose a file (stays on your device)
      <input type="file" className="hidden" aria-label={label} onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
    </label>
    {result && (
      <dl className="text-xs space-y-2 break-all">
        <div><dt className="text-muted-foreground">File</dt><dd>{result.name} · {(result.size / 1024).toFixed(1)} KB · {result.type}</dd></div>
        <div><dt className="text-muted-foreground">SHA-256 (exact match)</dt>
          <dd className="font-mono flex gap-2 items-start">{result.sha256}
            <button aria-label="Copy SHA-256" onClick={() => { navigator.clipboard.writeText(result.sha256); toast.success("Hash copied"); }}><Copy className="h-3 w-3" /></button></dd></div>
        <div><dt className="text-muted-foreground">Perceptual hash (similar images)</dt><dd className="font-mono">{result.phash ?? "Not available — file is not an image"}</dd></div>
        <div><dt className="text-muted-foreground">Generated at</dt><dd>{result.at}</dd></div>
      </dl>
    )}
  </div>
);

const DigitalFingerprint = () => {
  const [a, setA] = useState<Result | null>(null);
  const [b, setB] = useState<Result | null>(null);
  const [busy, setBusy] = useState<"a" | "b" | null>(null);
  const run = async (slot: "a" | "b", f: File) => {
    setBusy(slot);
    try { const r = await hashFile(f); (slot === "a" ? setA : setB)(r); toast.success("Fingerprint generated"); }
    catch { toast.error("Could not read this file"); }
    finally { setBusy(null); }
  };
  const dist = a?.phash && b?.phash ? hammingHex(a.phash, b.phash) : null;

  const download = () => {
    const blob = new Blob([JSON.stringify({ original: a, comparison: b, perceptualDistance: dist }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), { href: url, download: "fingerprint-record.json" }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolPageLayout titleKey="tool.fingerprint.title" descKey="tool.fingerprint.desc" icon={<Fingerprint className="h-6 w-6" />}>
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <Slot label="Original file" result={a} busy={busy === "a"} onFile={(f) => run("a", f)} />
          <Slot label="Compare with (optional)" result={b} busy={busy === "b"} onFile={(f) => run("b", f)} />
        </div>
        {a && b && (
          <div className="rounded-lg border border-border bg-card p-5 space-y-1 text-sm">
            <p><strong>Exact match:</strong> {a.sha256 === b.sha256 ? "Yes — files are byte-for-byte identical" : "No — files differ"}</p>
            <p><strong>Visual similarity:</strong> {dist === null ? "Needs two images" : `${similarityVerdict(dist)} (distance ${dist}/64)`}</p>
          </div>
        )}
        {a && <Button variant="outline" onClick={download}>Download fingerprint record</Button>}
        <p className="text-xs text-muted-foreground">Files are hashed in your browser and never uploaded. Keep the record with your evidence to prove ownership or show tampering.</p>
      </div>
    </ToolPageLayout>
  );
};

export default DigitalFingerprint;
