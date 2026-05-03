export interface GuideStep {
  id: string;
  question: string;
  subtitle?: string;
  options: GuideOption[];
}

export interface GuideOption {
  label: string;
  description: string;
  icon: string;
  /** Next step ID, or a route path to navigate to */
  next: string;
}

/**
 * Centralized onboarding guide steps.
 * - `next` starting with "/" → navigates to that dashboard route
 * - `next` matching a step `id` → advances to that step
 */
export const guideSteps: GuideStep[] = [
  {
    id: "start",
    question: "What brings you here today?",
    subtitle: "Select the situation that best describes your concern.",
    options: [
      { label: "Someone is impersonating me", description: "Fake profiles, stolen identity", icon: "Users", next: "impersonation" },
      { label: "My images are being misused", description: "Deepfakes, non-consensual sharing", icon: "Image", next: "image-misuse" },
      { label: "I think my data was leaked", description: "Email breach, password leak", icon: "Mail", next: "/dashboard/email-breach" },
      { label: "I received a suspicious link", description: "Phishing, scam websites", icon: "Globe", next: "/dashboard/website-safety" },
      { label: "I need to report abuse", description: "Harassment, threats, cyberbullying", icon: "FileWarning", next: "report-abuse" },
      { label: "I'm not sure / need help", description: "Let us guide you step by step", icon: "Compass", next: "/dashboard/incident-navigator" },
    ],
  },
  {
    id: "impersonation",
    question: "How is the impersonation happening?",
    subtitle: "This helps us recommend the right investigation tool.",
    options: [
      { label: "Fake social media profile", description: "Someone created an account using my name/photos", icon: "Users", next: "/dashboard/username-osint" },
      { label: "Fake website using my identity", description: "A website is pretending to be me or my business", icon: "Globe", next: "/dashboard/website-safety" },
      { label: "My photos are used elsewhere", description: "My images appear on unknown profiles", icon: "Search", next: "/dashboard/reverse-image" },
      { label: "I want to collect evidence first", description: "Preserve proof before reporting", icon: "Fingerprint", next: "/dashboard/fingerprint" },
    ],
  },
  {
    id: "image-misuse",
    question: "What type of image misuse are you facing?",
    subtitle: "We'll route you to the best analysis tool.",
    options: [
      { label: "Image looks manipulated / deepfake", description: "The image may have been altered or AI-generated", icon: "Image", next: "/dashboard/image-risk" },
      { label: "My photo is being used without consent", description: "Find where it's been posted", icon: "Search", next: "/dashboard/reverse-image" },
      { label: "I have a suspicious file to analyze", description: "Upload for automated risk detection", icon: "Upload", next: "/dashboard/smart-upload" },
      { label: "I need to hash evidence for legal use", description: "Create tamper-proof digital fingerprint", icon: "Fingerprint", next: "/dashboard/fingerprint" },
    ],
  },
  {
    id: "report-abuse",
    question: "What kind of support do you need?",
    subtitle: "We can help you report and cope with the situation.",
    options: [
      { label: "File a formal abuse report", description: "Document and submit evidence systematically", icon: "FileWarning", next: "/dashboard/abuse-report" },
      { label: "Report to government authorities", description: "Step-by-step guide for Indian cyber authorities", icon: "Landmark", next: "/dashboard/government-guide" },
      { label: "I need emotional support first", description: "Access helplines and coping resources", icon: "Heart", next: "/dashboard/emotional-support" },
      { label: "Collect evidence before reporting", description: "Hash and preserve digital proof", icon: "Fingerprint", next: "/dashboard/fingerprint" },
    ],
  },
];
