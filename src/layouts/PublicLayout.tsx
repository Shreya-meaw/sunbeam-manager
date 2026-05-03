import { Outlet } from "react-router-dom";
import Navbar from "@/components/landing/navbar/Navbar";
import FlowStepper from "@/components/shared/FlowStepper";

const PublicLayout = () => (
  <div className="min-h-screen flex flex-col bg-calm">
    <Navbar />
    <FlowStepper />
    <main className="flex-1 pt-16">
      <Outlet />
    </main>
  </div>
);

export default PublicLayout;
