import { SidebarTrigger } from "@/components/ui/sidebar";
import { IncidentInput } from "@/components/headerGuide/IncidentInput";
import { RiskBadge } from "@/components/ui/RiskBadge";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import ThemeToggle from "@/components/shared/ThemeToggle";
import LanguageToggle from "@/components/shared/LanguageToggle";

export const Topbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="flex h-16 shrink-0 items-center gap-4 border-b border-border px-4">
      <SidebarTrigger />
      <div className="flex-1 max-w-md">
        <IncidentInput variant="compact" />
      </div>
      <div className="flex items-center gap-2 sm:gap-3 ml-auto">
        <LanguageToggle />
        <ThemeToggle />
        <RiskBadge level="low" />
        <span className="text-sm text-muted-foreground hidden sm:inline">{user?.name}</span>
        <Button variant="ghost" size="icon" onClick={logout} title="Logout">
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
};
