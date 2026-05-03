export interface IncidentOption {
  value: string;
  label: string;
  description: string;
  path: string;
}

export const incidentOptions: IncidentOption[] = [
  { value: "fake-profile", label: "Fake Profile Detected", description: "Someone created a fake profile using your identity", path: "/dashboard/username-osint" },
  { value: "suspicious-image", label: "Suspicious Image Found", description: "Found a manipulated or stolen image online", path: "/dashboard/image-risk" },
  { value: "email-breach", label: "Email Compromised", description: "Your email may have been part of a data breach", path: "/dashboard/email-breach" },
  { value: "suspicious-website", label: "Suspicious Website", description: "Found a potentially dangerous or phishing website", path: "/dashboard/website-safety" },
  { value: "need-evidence", label: "Need to Collect Evidence", description: "Collect and preserve digital abuse evidence", path: "/dashboard/abuse-report" },
  { value: "image-search", label: "Find My Images Online", description: "Search where your images appear across the internet", path: "/dashboard/reverse-image" },
  { value: "need-guidance", label: "Not Sure What Happened", description: "Get guided through identifying your issue", path: "/dashboard/incident-navigator" },
  { value: "emotional-support", label: "Need Emotional Support", description: "Access coping resources and emotional support", path: "/dashboard/emotional-support" },
  { value: "report-abuse", label: "Report to Authorities", description: "File a report with Indian cyber authorities", path: "/dashboard/government-guide" },
];
