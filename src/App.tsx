import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import AuthProviderCheck from "@/context/AuthProviderCheck";
import { LanguageProvider } from "@/context/LanguageContext";
import LanguageProviderCheck from "@/context/LanguageProviderCheck";
import { ThemeProvider } from "@/context/ThemeContext";

import PublicLayout from "@/layouts/PublicLayout";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/DashboardLayout";
import ProtectedRoute from "@/app/ProtectedRoute";

import LandingPage from "@/pages/public/LandingPage";
import BlogsPage from "@/pages/public/BlogsPage";
import BlogOne from "@/pages/public/blogs/BlogOne";
import BlogTwo from "@/pages/public/blogs/BlogTwo";
import ApiReferencePage from "@/pages/public/ApiReferencePage";
import CommunityPage from "@/pages/public/CommunityPage";
import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";
import DashboardHome from "@/pages/dashboard/DashboardHome";
import NotFound from "@/pages/NotFound";

import IncidentNavigator from "@/features/incidentNavigator/IncidentNavigator";
import ImageRiskAnalyzer from "@/features/imageRisk/ImageRiskAnalyzer";
import ReverseImageSearch from "@/features/reverseImage/ReverseImageSearch";
import UsernameOSINT from "@/features/usernameOSINT/UsernameOSINT";
import EmailBreachChecker from "@/features/emailBreach/EmailBreachChecker";
import WebsiteSafetyChecker from "@/features/websiteSafety/WebsiteSafetyChecker";
import AbuseReport from "@/features/abuseReport/AbuseReport";
import SmartUpload from "@/features/smartUpload/SmartUpload";
import DigitalFingerprint from "@/features/fingerprint/DigitalFingerprint";
import GovernmentGuide from "@/features/governmentGuide/GovernmentGuide";
import EmotionalSupport from "@/features/emotionalSupport/EmotionalSupport";
import OsintModule from "@/features/osint/OsintModule";
import OsintHistoryPage from "@/features/osint/pages/OsintHistoryPage";
import OsintHistoryDetailPage from "@/features/osint/pages/OsintHistoryDetailPage";
import OsintDebugPanel from "@/features/osint/pages/OsintDebugPanel";
import EmailAiAssessmentPage from "@/features/osint/pages/EmailAiAssessmentPage";
import SecurityToolsHub from "@/features/securityHub/SecurityToolsHub";
import IntegrationsSettings from "@/pages/dashboard/IntegrationsSettings";
import ReactivateAccountsPage from "@/pages/dashboard/ReactivateAccountsPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <ThemeProvider>
        <AuthProvider>
          <AuthProviderCheck />
          <LanguageProvider>
            <LanguageProviderCheck />
            <BrowserRouter>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<LandingPage />} />
                <Route path="/blogs" element={<BlogsPage />} />
                <Route path="/blogs/blog-one" element={<BlogOne />} />
                <Route path="/blogs/blog-two" element={<BlogTwo />} />
                <Route path="/api-reference" element={<ApiReferencePage />} />
                <Route path="/community" element={<CommunityPage />} />
              </Route>
              <Route element={<AuthLayout />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
              </Route>
              <Route element={<ProtectedRoute />}>
                <Route element={<DashboardLayout />}>
                  <Route path="/dashboard" element={<DashboardHome />} />
                  <Route path="/dashboard/incident-navigator" element={<IncidentNavigator />} />
                  <Route path="/dashboard/osint" element={<OsintModule />} />
                  <Route path="/dashboard/osint/history" element={<OsintHistoryPage />} />
                  <Route path="/dashboard/osint/history/:id" element={<OsintHistoryDetailPage />} />
                  <Route path="/dashboard/osint/debug" element={<OsintDebugPanel />} />
                  <Route path="/dashboard/osint/email-ai" element={<EmailAiAssessmentPage />} />
                  <Route path="/dashboard/security-hub" element={<SecurityToolsHub />} />
                  <Route path="/dashboard/image-risk" element={<ImageRiskAnalyzer />} />
                  <Route path="/dashboard/reverse-image" element={<ReverseImageSearch />} />
                  <Route path="/dashboard/username-osint" element={<UsernameOSINT />} />
                  <Route path="/dashboard/email-breach" element={<EmailBreachChecker />} />
                  <Route path="/dashboard/website-safety" element={<WebsiteSafetyChecker />} />
                  <Route path="/dashboard/abuse-report" element={<AbuseReport />} />
                  <Route path="/dashboard/smart-upload" element={<SmartUpload />} />
                  <Route path="/dashboard/fingerprint" element={<DigitalFingerprint />} />
                  <Route path="/dashboard/government-guide" element={<GovernmentGuide />} />
                  <Route path="/dashboard/emotional-support" element={<EmotionalSupport />} />
                  <Route path="/dashboard/settings/integrations" element={<IntegrationsSettings />} />
                  <Route path="/dashboard/settings/reactivate-accounts" element={<ReactivateAccountsPage />} />
                </Route>
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
            </BrowserRouter>
          </LanguageProvider>
        </AuthProvider>
      </ThemeProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
