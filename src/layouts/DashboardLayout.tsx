import { SidebarProvider } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/navigation/DashboardSidebar";
import { Topbar } from "@/components/navigation/Topbar";
import { Outlet } from "react-router-dom";
import FlowStepper from "@/components/shared/FlowStepper";

const DashboardLayout = () => (
  <SidebarProvider>
    <div className="flex min-h-screen w-full bg-calm">
      <DashboardSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        {/* Always-visible flow indicator: Landing → Dashboard → Scan → Result */}
        <FlowStepper />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
          <div className="mx-auto w-full max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  </SidebarProvider>
);

export default DashboardLayout;
