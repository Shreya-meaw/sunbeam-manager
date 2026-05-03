import { useLanguage } from "@/context/LanguageContext";
import { MessageSquare, Brain, ShieldCheck } from "lucide-react";

const steps = [
  { titleKey: "unveil.step1.title", descKey: "unveil.step1.desc", icon: MessageSquare },
  { titleKey: "unveil.step2.title", descKey: "unveil.step2.desc", icon: Brain },
  { titleKey: "unveil.step3.title", descKey: "unveil.step3.desc", icon: ShieldCheck },
];

const UnveilSection = () => {
  const { t } = useLanguage();

  return (
    <section className="py-20 px-4 bg-secondary">
      <div className="container mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="rounded-xl overflow-hidden bg-muted aspect-video flex items-center justify-center">
          <div className="text-center text-muted-foreground">
            <Brain className="h-16 w-16 mx-auto mb-3 text-primary/40" />
            <p className="text-sm">Animated explainer video</p>
          </div>
        </div>
        <div>
          <h2 className="text-3xl font-bold text-foreground mb-8">{t("unveil.title")}</h2>
          <div className="space-y-8">
            {steps.map((step, i) => (
              <div key={i} className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <step.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">{t(step.titleKey)}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{t(step.descKey)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default UnveilSection;
