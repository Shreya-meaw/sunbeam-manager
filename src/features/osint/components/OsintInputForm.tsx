/* =============================================================================
 * OSINT — UNIFIED INPUT FORM
 * -----------------------------------------------------------------------------
 * Smart input that auto-detects what the user typed (or uploaded) and runs
 * the right engine. Used by the unified /dashboard/osint page.
 * =========================================================================== */

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Upload, Search } from "lucide-react";
import { detectInputType } from "@/features/osint/_shared/detectInput";
import type { OsintInputType } from "@/features/osint/_shared/types";

interface OsintInputFormProps {
  loading: boolean;
  onSubmit: (input: string | File, forcedType?: OsintInputType) => void;
}

const TYPE_LABEL: Record<OsintInputType, string> = {
  username: "Username",
  email: "Email",
  url: "Website URL",
  phone: "Phone (India)",
  image: "Image",
  unknown: "Unknown",
};

const OsintInputForm = ({ loading, onSubmit }: OsintInputFormProps) => {
  const [text, setText] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const detected = text ? detectInputType(text) : "unknown";

  const submitText = () => {
    if (!text.trim()) return;
    onSubmit(text.trim());
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onSubmit(file, "image");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submitText()}
          placeholder="Paste a username, email, URL or phone number…"
          disabled={loading}
          className="flex-1 min-w-[220px]"
          aria-label="OSINT input"
        />
        <Button onClick={submitText} disabled={loading || !text.trim()}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          <span className="ml-1.5">Scan</span>
        </Button>
        <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={loading}>
          <Upload className="h-4 w-4" />
          <span className="ml-1.5">Upload image</span>
        </Button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
      </div>
      {text && (
        <div className="text-xs text-muted-foreground flex items-center gap-2">
          Detected:{" "}
          <Badge variant={detected === "unknown" ? "destructive" : "secondary"} className="capitalize">
            {TYPE_LABEL[detected]}
          </Badge>
        </div>
      )}
      <p className="text-xs text-muted-foreground">
        Image bytes are processed in your browser only — they are hashed locally and never uploaded.
      </p>
    </div>
  );
};

export default OsintInputForm;
