import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { Heart, Phone } from "lucide-react";

const helplines = [
  { name: "iCall Psychosocial Helpline", number: "9152987821", desc: "Professional counseling support" },
  { name: "Vandrevala Foundation", number: "1860-2662-345", desc: "24/7 mental health support" },
  { name: "NIMHANS Helpline", number: "080-46110007", desc: "National mental health helpline" },
];

const EmotionalSupport = () => (
  <ToolPageLayout titleKey="tool.emotionalSupport.title" descKey="tool.emotionalSupport.desc" icon={<Heart className="h-6 w-6" />}>
    <div className="space-y-6 max-w-2xl">
      <div className="rounded-lg border border-primary/20 bg-primary/5 p-6">
        <p className="text-sm leading-relaxed">
          It's completely normal to feel overwhelmed after a digital incident. You're not alone, and help is available. Below are trusted helplines you can reach out to anytime.
        </p>
      </div>
      <div className="space-y-3">
        {helplines.map((h) => (
          <a key={h.name} href={`tel:${h.number}`} className="flex items-center gap-4 rounded-lg border border-border bg-card p-5 transition-all hover:border-primary/40">
            <Phone className="h-5 w-5 text-primary shrink-0" />
            <div>
              <div className="font-medium">{h.name}</div>
              <div className="text-sm text-muted-foreground">{h.number} — {h.desc}</div>
            </div>
          </a>
        ))}
      </div>
    </div>
  </ToolPageLayout>
);

export default EmotionalSupport;
