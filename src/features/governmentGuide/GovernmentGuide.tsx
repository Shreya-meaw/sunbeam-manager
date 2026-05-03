import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { Landmark, ExternalLink } from "lucide-react";

const resources = [
  { name: "National Cyber Crime Reporting Portal", url: "https://cybercrime.gov.in", desc: "Official Indian government portal for reporting cybercrimes online" },
  { name: "Cyber Crime Helpline", url: "tel:1930", desc: "Call 1930 — National toll-free helpline for cyber fraud" },
  { name: "Women Helpline", url: "tel:181", desc: "Call 181 — For women facing online harassment or abuse" },
];

const GovernmentGuide = () => (
  <ToolPageLayout titleKey="tool.govGuide.title" descKey="tool.govGuide.desc" icon={<Landmark className="h-6 w-6" />}>
    <div className="space-y-4 max-w-2xl">
      {resources.map((r) => (
        <a key={r.name} href={r.url} target="_blank" rel="noopener noreferrer" className="flex items-start gap-4 rounded-lg border border-border bg-card p-5 transition-all hover:border-primary/40">
          <Landmark className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <div className="font-medium flex items-center gap-2">{r.name} <ExternalLink className="h-3 w-3" /></div>
            <p className="text-sm text-muted-foreground">{r.desc}</p>
          </div>
        </a>
      ))}
    </div>
  </ToolPageLayout>
);

export default GovernmentGuide;
