/* =============================================================================
 * OSINT — UNIFIED INPUT FORM
 * -----------------------------------------------------------------------------
 * Smart input that auto-detects what the user typed (or uploaded) and runs
 * the right engine. When the input is a username, an optional platform select
 * is exposed so the result can be focused on Instagram / Twitter / Facebook /
 * GitHub / Other.
 * =========================================================================== */

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Loader2, Upload, Search } from "lucide-react";
import { detectInputType } from "@/features/osint/_shared/detectInput";
import type { OsintInputType } from "@/features/osint/_shared/types";

interface OsintInputFormProps {
  loading: boolean;
  onSubmit: (input: string | File, forcedType?: OsintInputType, platform?: string) => void;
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
  const [platform, setPlatform] = useState<string>("any");
  const fileRef = useRef<HTMLInputElement>(null);
  const detected = text ? detectInputType(text) : "unknown";

  const submitText = () => {
    if (!text.trim()) return;
    const plat = platform !== "any" ? platform : undefined;
    onSubmit(text.trim(), undefined, plat);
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
        {detected === "username" && (
          <Select value={platform} onValueChange={setPlatform} disabled={loading}>
            <SelectTrigger className="w-[150px]" aria-label="Target platform">
              <SelectValue placeholder="Platform" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any / Other</SelectItem>
              <SelectItem value="instagram">Instagram</SelectItem>
              <SelectItem value="twitter">Twitter / X</SelectItem>
              <SelectItem value="facebook">Facebook</SelectItem>
              <SelectItem value="github">GitHub</SelectItem>
            </SelectContent>
          </Select>
        )}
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
          {detected === "username" && platform !== "any" && (
            <span className="ml-1">· focused on <span className="capitalize font-medium">{platform}</span></span>
          )}
        </div>
      )}
      <p className="text-xs text-muted-foreground">
        Uses free public APIs only — Cloudflare DNS (MX), GitHub, Reddit, Gravatar, REST Countries, libphonenumber, EXIF. No API keys required. If a source returns nothing you'll see a clear "No data found" instead of fabricated info.
      </p>
    </div>
  );
};

export default OsintInputForm;
