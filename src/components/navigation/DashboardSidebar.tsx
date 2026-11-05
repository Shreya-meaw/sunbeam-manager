import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { NavLink } from "@/components/navigation/NavLink";
import { Shield, LayoutDashboard, Compass, Image, Search, Users, Mail, Globe, FileWarning, Upload, Fingerprint, Landmark, Heart, ScanSearch, History, Bug, Settings, UserCheck, Sparkles, Radar } from "lucide-react";
import { useIsAdmin } from "@/hooks/useIsAdmin";

const navItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
];

const toolItems = [
  { title: "OSINT Intelligence", url: "/dashboard/osint", icon: ScanSearch },
  { title: "Security Tools Hub", url: "/dashboard/security-hub", icon: Radar },
  { title: "AI Email Assessment", url: "/dashboard/osint/email-ai", icon: Sparkles },
  { title: "Scan History", url: "/dashboard/osint/history", icon: History },
  { title: "Incident Navigator", url: "/dashboard/incident-navigator", icon: Compass },
  { title: "Image Risk Analyzer", url: "/dashboard/image-risk", icon: Image },
  { title: "Reverse Image Search", url: "/dashboard/reverse-image", icon: Search },
  { title: "Username OSINT", url: "/dashboard/username-osint", icon: Users },
  { title: "Email Breach Checker", url: "/dashboard/email-breach", icon: Mail },
  { title: "Website Safety", url: "/dashboard/website-safety", icon: Globe },
  { title: "Abuse Report", url: "/dashboard/abuse-report", icon: FileWarning },
  { title: "Smart Upload", url: "/dashboard/smart-upload", icon: Upload },
  { title: "Digital Fingerprint", url: "/dashboard/fingerprint", icon: Fingerprint },
  { title: "Government Guide", url: "/dashboard/government-guide", icon: Landmark },
  { title: "Emotional Support", url: "/dashboard/emotional-support", icon: Heart },
];

// Items only shown when useIsAdmin() returns true.
const adminItems = [
  { title: "Integration Settings", url: "/dashboard/settings/integrations", icon: Settings },
  { title: "Reactivate Accounts", url: "/dashboard/settings/reactivate-accounts", icon: UserCheck },
  { title: "OSINT Debug", url: "/dashboard/osint/debug", icon: Bug },
];

export const DashboardSidebar = () => {
  const isAdmin = useIsAdmin();
  return (
  <Sidebar>
    <div className="flex h-16 items-center gap-2.5 border-b border-sidebar-border px-4">
      <Shield className="h-6 w-6 text-primary" />
      <span className="text-lg font-bold tracking-tight">TraanaAI</span>
    </div>
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel>Overview</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton asChild>
                  <NavLink to={item.url} end activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium">
                    <item.icon className="h-4 w-4 mr-2" />
                    <span>{item.title}</span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
      <SidebarGroup>
        <SidebarGroupLabel>Security Tools</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {toolItems.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton asChild>
                  <NavLink to={item.url} end activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium">
                    <item.icon className="h-4 w-4 mr-2" />
                    <span>{item.title}</span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
      {isAdmin && (
        <SidebarGroup>
          <SidebarGroupLabel>Admin</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {adminItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink to={item.url} end activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium">
                      <item.icon className="h-4 w-4 mr-2" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      )}
    </SidebarContent>
  </Sidebar>
  );
};
