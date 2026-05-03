/* =============================================================================
 * Image Risk Analyzer — wired to the OSINT image engine.
 * Image bytes are hashed in-browser only (never uploaded).
 * =========================================================================== */

import { useRef } from "react";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { Image as ImageIcon, Loader2 } from "lucide-react";
import { useOsintScan } from "@/features/osint/hooks/useOsintScan";
import OsintReportView from "@/features/osint/components/OsintReportView";

const ImageRiskAnalyzer = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const { loading, report, error, scan } = useOsintScan();

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) scan(file, "image");
  };

  return (
    <ToolPageLayout titleKey="tool.imageRisk.title" descKey="tool.imageRisk.desc" icon={<ImageIcon className="h-6 w-6" />}>
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={loading}
          className="w-full rounded-lg border border-dashed border-border bg-card/50 p-12 text-center transition hover:border-primary/40 hover:bg-card disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-10 w-10 text-primary mx-auto mb-4 animate-spin" />
              <p className="text-muted-foreground">Hashing &amp; running checks…</p>
            </>
          ) : (
            <>
              <ImageIcon className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Click to upload an image for analysis. Bytes never leave your browser.</p>
            </>
          )}
        </button>
        <input ref={inputRef} type="file" accept="image/*" hidden onChange={onPick} />
        {error && <p className="text-sm text-destructive">{error}</p>}
        {report && <OsintReportView report={report} />}
      </div>
    </ToolPageLayout>
  );
};

export default ImageRiskAnalyzer;
