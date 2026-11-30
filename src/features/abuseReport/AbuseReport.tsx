import { useEffect, useState } from "react";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { FileWarning, Loader2, Trash2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { sha256Hex } from "@/features/fingerprint/hashing";

const TYPES = ["Harassing message", "Blackmail attempt", "Fake profile created", "Image misuse", "Suspicious link", "Other"];
const ALLOWED = ["image/png", "image/jpeg", "image/webp", "image/gif", "application/pdf"];
const MAX = 10 * 1024 * 1024;

type Evidence = { path: string; name: string; size: number; type: string; sha256: string; uploaded_at: string };
type Report = { id: string; incident_type: string; profile_link: string | null; description: string; evidence: Evidence[]; status: string; created_at: string };

const AbuseReport = () => {
  const { user } = useAuth();
  const [type, setType] = useState("");
  const [link, setLink] = useState("");
  const [desc, setDesc] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [reports, setReports] = useState<Report[]>([]);

  const load = async () => {
    const { data, error } = await supabase.from("abuse_reports").select("*").order("created_at", { ascending: false });
    if (!error) setReports((data ?? []) as unknown as Report[]);
  };
  useEffect(() => { if (user) load(); }, [user]);

  const pick = (list: FileList | null) => {
    const ok: File[] = [];
    for (const f of Array.from(list ?? [])) {
      if (!ALLOWED.includes(f.type)) { toast.error(`${f.name}: only images or PDF allowed`); continue; }
      if (f.size > MAX) { toast.error(`${f.name}: larger than 10 MB`); continue; }
      ok.push(f);
    }
    setFiles(ok);
  };

  const submit = async () => {
    if (!user) return toast.error("Please sign in first");
    if (!type || desc.trim().length < 10) return toast.error("Choose an incident type and describe it (at least 10 characters)");
    if (link && !/^https?:\/\//i.test(link.trim())) return toast.error("Link must start with http:// or https://");
    setSaving(true);
    try {
      const evidence: Evidence[] = [];
      for (const f of files) {
        const sha256 = await sha256Hex(await f.arrayBuffer());
        const path = `${user.id}/${crypto.randomUUID()}-${f.name.replace(/[^\w.-]/g, "_")}`;
        const { error } = await supabase.storage.from("abuse-evidence").upload(path, f, { contentType: f.type });
        if (error) throw error;
        evidence.push({ path, name: f.name, size: f.size, type: f.type, sha256, uploaded_at: new Date().toISOString() });
      }
      const { error } = await supabase.from("abuse_reports").insert({
        user_id: user.id, incident_type: type, profile_link: link.trim() || null, description: desc.trim().slice(0, 5000), evidence: evidence as never,
      });
      if (error) throw error;
      toast.success("Report saved securely");
      setType(""); setLink(""); setDesc(""); setFiles([]);
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save report");
    } finally { setSaving(false); }
  };

  const open = async (path: string) => {
    const { data, error } = await supabase.storage.from("abuse-evidence").createSignedUrl(path, 120);
    if (error || !data) return toast.error("Could not open file");
    window.open(data.signedUrl, "_blank", "noopener");
  };

  const remove = async (r: Report) => {
    if (!confirm("Delete this report and its evidence?")) return;
    if (r.evidence.length) await supabase.storage.from("abuse-evidence").remove(r.evidence.map((e) => e.path));
    const { error } = await supabase.from("abuse_reports").delete().eq("id", r.id);
    if (error) return toast.error("Could not delete");
    toast.success("Report deleted");
    load();
  };

  return (
    <ToolPageLayout titleKey="tool.abuseReport.title" descKey="tool.abuseReport.desc" icon={<FileWarning className="h-6 w-6" />}>
      <div className="space-y-8">
        <div className="rounded-lg border border-border bg-card p-5 space-y-4 max-w-2xl">
          <div className="space-y-2">
            <Label>What happened?</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger aria-label="Incident type"><SelectValue placeholder="Choose incident type" /></SelectTrigger>
              <SelectContent>{TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ar-link">Fake profile or suspicious link (optional)</Label>
            <Input id="ar-link" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://..." maxLength={500} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ar-desc">Describe the incident</Label>
            <Textarea id="ar-desc" value={desc} onChange={(e) => setDesc(e.target.value)} rows={5} maxLength={5000} placeholder="When did it start, who is involved, what was said or shared..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ar-files">Screenshots or images (PNG, JPG, WEBP, GIF, PDF — up to 10 MB each)</Label>
            <Input id="ar-files" type="file" multiple accept={ALLOWED.join(",")} onChange={(e) => pick(e.target.files)} />
            {files.length > 0 && <p className="text-xs text-muted-foreground">{files.length} file(s) ready</p>}
          </div>
          <Button onClick={submit} disabled={saving}>{saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Submit report</Button>
          <p className="text-xs text-muted-foreground">Evidence is stored privately. Each file gets a SHA-256 fingerprint and timestamp so you can show it was not altered.</p>
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Your reports</h2>
          {reports.length === 0 && <p className="text-sm text-muted-foreground">No reports yet.</p>}
          {reports.map((r) => (
            <div key={r.id} className="rounded-lg border border-border bg-card p-4 space-y-2">
              <div className="flex justify-between gap-2">
                <div>
                  <p className="font-medium">{r.incident_type}</p>
                  <p className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString()} · {r.status}</p>
                </div>
                <Button size="icon" variant="ghost" aria-label="Delete report" onClick={() => remove(r)}><Trash2 className="h-4 w-4" /></Button>
              </div>
              {r.profile_link && <p className="text-sm break-all">Link: {r.profile_link}</p>}
              <p className="text-sm whitespace-pre-wrap">{r.description}</p>
              {r.evidence.map((e) => (
                <div key={e.path} className="text-xs flex items-center gap-2 break-all">
                  <button className="underline flex items-center gap-1" onClick={() => open(e.path)}><Download className="h-3 w-3" />{e.name}</button>
                  <span className="font-mono text-muted-foreground">SHA-256 {e.sha256}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </ToolPageLayout>
  );
};

export default AbuseReport;
