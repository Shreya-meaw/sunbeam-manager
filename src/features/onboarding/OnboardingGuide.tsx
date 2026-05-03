import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { guideSteps } from "./onboardingSteps";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  ArrowLeft,
  SkipForward,
  Shield,
  Users,
  Image,
  Mail,
  Globe,
  FileWarning,
  Compass,
  Search,
  Fingerprint,
  Upload,
  Landmark,
  Heart,
} from "lucide-react";

const iconMap: Record<string, React.ElementType> = {
  Users, Image, Mail, Globe, FileWarning, Compass, Search, Fingerprint, Upload, Landmark, Heart, Shield,
};

interface OnboardingGuideProps {
  onSkip: () => void;
}

const OnboardingGuide = ({ onSkip }: OnboardingGuideProps) => {
  const [stepHistory, setStepHistory] = useState<string[]>(["start"]);
  const navigate = useNavigate();

  const currentStepId = stepHistory[stepHistory.length - 1];
  const currentStep = useMemo(
    () => guideSteps.find((s) => s.id === currentStepId),
    [currentStepId]
  );

  const handleSelect = (next: string) => {
    if (next.startsWith("/")) {
      // Mark onboarding as done, then navigate
      localStorage.setItem("traana_onboarding_done", "true");
      navigate(next);
    } else {
      setStepHistory((prev) => [...prev, next]);
    }
  };

  const handleBack = () => {
    if (stepHistory.length > 1) {
      setStepHistory((prev) => prev.slice(0, -1));
    }
  };

  if (!currentStep) return null;

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-2 text-sm text-primary mb-6">
            <Shield className="h-4 w-4" />
            Guided Setup
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStepId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <h1 className="text-2xl md:text-3xl font-bold mb-2">{currentStep.question}</h1>
              {currentStep.subtitle && (
                <p className="text-muted-foreground">{currentStep.subtitle}</p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Options */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStepId}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="grid gap-3"
          >
            {currentStep.options.map((option) => {
              const Icon = iconMap[option.icon] || Shield;
              return (
                <button
                  key={option.label}
                  onClick={() => handleSelect(option.next)}
                  className="group flex items-center gap-4 rounded-xl border border-border bg-card p-5 text-left transition-all hover:border-primary/40 hover:bg-secondary/50"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium">{option.label}</div>
                    <div className="text-sm text-muted-foreground">{option.description}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:text-primary transition-all" />
                </button>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8">
          <div>
            {stepHistory.length > 1 && (
              <Button variant="ghost" size="sm" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4 mr-1" /> Back
              </Button>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={onSkip} className="text-muted-foreground">
            <SkipForward className="h-4 w-4 mr-1" /> Skip to Dashboard
          </Button>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-1.5 mt-6">
          {stepHistory.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === stepHistory.length - 1
                  ? "w-6 bg-primary"
                  : "w-1.5 bg-muted-foreground/30"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default OnboardingGuide;
