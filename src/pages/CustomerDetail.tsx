import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { DocumentsTab } from "@/components/customer-detail/DocumentsTab";
import { NewConnectionTab } from "@/components/customer-detail/NewConnectionTab";
import { ChecklistTab } from "@/components/customer-detail/ChecklistTab";
import { SanctionTab } from "@/components/customer-detail/SanctionTab";
import { JansamarthTab } from "@/components/customer-detail/JansamarthTab";
import { CompletionReportTab } from "@/components/customer-detail/CompletionReportTab";
import { RTSDocumentsTab } from "@/components/customer-detail/RTSDocumentsTab";
import { WiringTab } from "@/components/customer-detail/WiringTab";
import { InspectionQCTab } from "@/components/customer-detail/InspectionQCTab";
import { ReleaseOrderTab } from "@/components/customer-detail/ReleaseOrderTab";
import { MeterFittingTab } from "@/components/customer-detail/MeterFittingTab";
import { CommissioningTab } from "@/components/customer-detail/CommissioningTab";
import { EditCustomerDialog } from "@/components/customers/EditCustomerDialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const CustomerDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<any>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const fetchCustomer = async () => {
    if (!id) return;
    
    const { data, error } = await supabase
      .from("customers")
      .select("*")
      .eq("id", id)
      .single();

    if (data && !error) {
      setCustomer(data);
    }
  };

  useEffect(() => {
    fetchCustomer();
  }, [id]);

  const handleDelete = async () => {
    if (!id) return;

    const { error } = await supabase
      .from("customers")
      .delete()
      .eq("id", id);

    if (error) {
      toast.error("Failed to delete customer");
    } else {
      toast.success("Customer deleted successfully");
      navigate("/customers");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-destructive/10 text-destructive";
      case "in_progress":
        return "bg-warning/10 text-warning";
      case "completed":
        return "bg-success/10 text-success";
      default:
        return "";
    }
  };

  if (!customer) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate("/customers")}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold">{customer.customer_name}</h1>
              <p className="text-muted-foreground">Consumer: {customer.consumer_number || "N/A"}</p>
            </div>
            <Badge className={getStatusColor(customer.status)}>
              {customer.status.replace("_", " ").toUpperCase()}
            </Badge>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setEditDialogOpen(true)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
            <Button variant="destructive" onClick={() => setDeleteDialogOpen(true)}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Customer Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Mobile</p>
                <p className="font-medium">{customer.mobile_number}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">System Capacity</p>
                <p className="font-medium">{customer.system_capacity || "N/A"} kW</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Order Amount</p>
                <p className="font-medium">₹{customer.order_amount || "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Order Date</p>
                <p className="font-medium">{customer.order_date || "N/A"}</p>
              </div>
              <div className="col-span-2 md:col-span-4">
                <p className="text-sm text-muted-foreground">Address</p>
                <p className="font-medium">{customer.address || "N/A"}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="documents" className="w-full">
          <TabsList className="grid w-full grid-cols-6 lg:grid-cols-12">
            <TabsTrigger value="documents">Documents</TabsTrigger>
            <TabsTrigger value="new-connection">New Conn</TabsTrigger>
            <TabsTrigger value="checklist">Checklist</TabsTrigger>
            <TabsTrigger value="sanction">Sanction</TabsTrigger>
            <TabsTrigger value="jansamarth">Jansamarth</TabsTrigger>
            <TabsTrigger value="completion">Completion</TabsTrigger>
            <TabsTrigger value="rts">RTS Docs</TabsTrigger>
            <TabsTrigger value="wiring">Wiring</TabsTrigger>
            <TabsTrigger value="inspection">Inspection</TabsTrigger>
            <TabsTrigger value="release">Release</TabsTrigger>
            <TabsTrigger value="meter">Meter</TabsTrigger>
            <TabsTrigger value="commissioning">Commission</TabsTrigger>
          </TabsList>

          <TabsContent value="documents">
            <DocumentsTab customerId={id!} />
          </TabsContent>

          <TabsContent value="new-connection">
            <NewConnectionTab customerId={id!} />
          </TabsContent>

          <TabsContent value="checklist">
            <ChecklistTab customerId={id!} />
          </TabsContent>

          <TabsContent value="sanction">
            <SanctionTab customerId={id!} />
          </TabsContent>

          <TabsContent value="jansamarth">
            <JansamarthTab customerId={id!} />
          </TabsContent>

          <TabsContent value="completion">
            <CompletionReportTab customerId={id!} />
          </TabsContent>

          <TabsContent value="rts">
            <RTSDocumentsTab customerId={id!} />
          </TabsContent>

          <TabsContent value="wiring">
            <WiringTab customerId={id!} />
          </TabsContent>

          <TabsContent value="inspection">
            <InspectionQCTab customerId={id!} />
          </TabsContent>

          <TabsContent value="release">
            <ReleaseOrderTab customerId={id!} />
          </TabsContent>

          <TabsContent value="meter">
            <MeterFittingTab customerId={id!} />
          </TabsContent>

          <TabsContent value="commissioning">
            <CommissioningTab customerId={id!} />
          </TabsContent>
        </Tabs>
      </div>

      <EditCustomerDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        customer={customer}
        onSuccess={fetchCustomer}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Customer</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this customer? This action cannot be undone and will
              delete all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
};

export default CustomerDetail;
