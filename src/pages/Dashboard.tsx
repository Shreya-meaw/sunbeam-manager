import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FileText, Clock, CheckCircle, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    pendingDocs: 0,
    pendingQC: 0,
    commissionedToday: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      const { data: customers } = await supabase.from("customers").select("*");

      const { data: documents } = await supabase
        .from("documents")
        .select("upload_status");

      const { data: inspections } = await supabase
        .from("inspection_qc")
        .select("inspection_approval");

      const { data: meterFitting } = await supabase
        .from("meter_fitting")
        .select("system_start_date");

      const total = customers?.length || 0;

      const pendingDocs = documents?.filter(d =>
        d.upload_status === "pending" || !d.upload_status
      ).length || 0;

      const pendingQC = inspections?.filter(i =>
        !i.inspection_approval || i.inspection_approval === "pending"
      ).length || 0;

      const today = new Date().toISOString().split('T')[0];
      const commissionedToday = meterFitting?.filter(m =>
        m.system_start_date === today
      ).length || 0;

      setStats({
        totalCustomers: total,
        pendingDocs,
        pendingQC,
        commissionedToday,
      });
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: "Total Customers",
      value: stats.totalCustomers,
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Pending Documents",
      value: stats.pendingDocs,
      icon: FileText,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
    {
      title: "Pending QC",
      value: stats.pendingQC,
      icon: Clock,
      color: "text-amber-600",
      bgColor: "bg-amber-100",
    },
    {
      title: "Commissioned Today",
      value: stats.commissionedToday,
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Overview of your solar project tracking system</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat, index) => (
            <Card key={index} className="transition-all hover:shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <div className={`rounded-full p-2 ${stat.bgColor}`}>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  <TrendingUp className="inline h-3 w-3 mr-1" />
                  Active projects
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">No recent activity to display</p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
