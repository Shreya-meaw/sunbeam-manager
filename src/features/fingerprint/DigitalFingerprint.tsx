import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { Fingerprint } from "lucide-react";

const DigitalFingerprint = () => (
  <ToolPageLayout titleKey="tool.fingerprint.title" descKey="tool.fingerprint.desc" icon={<Fingerprint className="h-6 w-6" />}>
    <div className="rounded-lg border border-dashed border-border bg-card/50 p-12 text-center">
      <Fingerprint className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
      <p className="text-muted-foreground">Upload a file to generate its SHA-256 hash for tamper-proof evidence preservation.</p>
    </div>
  </ToolPageLayout>
);

export default DigitalFingerprint;
