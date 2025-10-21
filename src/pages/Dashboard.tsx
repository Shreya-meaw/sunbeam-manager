import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FileText, Clock, CheckCircle, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    pendingDocs: 0,
    inProgress: 0,
    commissioned: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      const { data: customers } = await supabase.from("customers").select("*");

      const { data: checklistData } = await supabase
        .from("checklist_items")
        .select("status, customer_id");

      const { data: commissioningData } = await supabase
        .from("commissioning")
        .select("customer_id");

      const total = customers?.length || 0;

      const inProgressCustomers = new Set();
      checklistData?.forEach((item) => {
        if (item.status === "in_progress" || item.status === "pending") {
          inProgressCustomers.add(item.customer_id);
        }
      });

      const commissionedIds = new Set(commissioningData?.map(c => c.customer_id) || []);

      const commissioned = commissionedIds.size;
      const inProgress = inProgressCustomers.size - commissioned;
      const pending = total - inProgress - commissioned;

      setStats({
        totalCustomers: total,
        pendingDocs: pending,
        inProgress,
        commissioned,
      });
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: "Total Customers",
      value: stats.totalCustomers,
      icon: Users,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Pending Projects",
      value: stats.pendingDocs,
      icon: FileText,
      color: "text-destructive",
      bgColor: "bg-destructive/10",
    },
    {
      title: "In Progress",
      value: stats.inProgress,
      icon: Clock,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
    {
      title: "Commissioned",
      value: stats.commissioned,
      icon: CheckCircle,
      color: "text-success",
      bgColor: "bg-success/10",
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
