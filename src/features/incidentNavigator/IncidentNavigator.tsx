import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { Compass, ArrowRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Step {
  question: string;
  options: { label: string; next: string | number }[];
}

const steps: Step[] = [
  {
    question: "What type of incident are you dealing with?",
    options: [
      { label: "Identity Theft / Fake Profile", next: "/dashboard/username-osint" },
      { label: "Image Misuse / Deepfake", next: "/dashboard/image-risk" },
      { label: "Email / Account Compromise", next: "/dashboard/email-breach" },
      { label: "Phishing / Suspicious Website", next: "/dashboard/website-safety" },
      { label: "Online Harassment / Abuse", next: "/dashboard/abuse-report" },
      { label: "I'm not sure", next: 1 },
    ],
  },
  {
    question: "Can you describe what happened more specifically?",
    options: [
      { label: "Someone is using my photos without consent", next: "/dashboard/reverse-image" },
      { label: "I received a suspicious link or message", next: "/dashboard/website-safety" },
      { label: "My personal data was leaked online", next: "/dashboard/email-breach" },
      { label: "I want to file a formal report", next: "/dashboard/government-guide" },
      { label: "I need emotional support first", next: "/dashboard/emotional-support" },
      { label: "I want to hash evidence for court", next: "/dashboard/fingerprint" },
    ],
  },
];

const IncidentNavigator = () => {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();

  const handleSelect = (next: string | number) => {
    if (typeof next === "string") {
      navigate(next);
    } else {
      setStep(next);
    }
  };

  const current = steps[step];

  return (
    <ToolPageLayout
      titleKey="tool.incidentNav.title"
      descKey="tool.incidentNav.desc"
      icon={<Compass className="h-6 w-6" />}
    >
      <div className="max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold">{current.question}</h3>
          {step > 0 && (
            <Button variant="ghost" size="sm" onClick={() => setStep(0)}>
              <RotateCcw className="h-4 w-4 mr-1" /> Start Over
            </Button>
          )}
        </div>
        <div className="grid gap-3">
          {current.options.map((opt) => (
            <button
              key={opt.label}
              onClick={() => handleSelect(opt.next)}
              className="group flex items-center justify-between rounded-lg border border-border bg-card p-4 text-left transition-all hover:border-primary/40 hover:bg-secondary"
            >
              <span className="font-medium">{opt.label}</span>
              <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">Step {step + 1} of {steps.length}</p>
      </div>
    </ToolPageLayout>
  );
};

export default IncidentNavigator;
