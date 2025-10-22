import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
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
const MOCK_CUSTOMERS: any = {
  "1": {
    id: "1",
    customer_name: "Rajesh Kumar",
    consumer_number: "MSN001234",
    mobile_number: "9876543210",
    address: "123 MG Road, Pune",
    system_capacity_kw: 5.0,
    order_amount: 350000,
    order_date: "2024-01-15"
  },
  "2": {
    id: "2",
    customer_name: "Priya Sharma",
    consumer_number: "MSN001235",
    mobile_number: "9876543211",
    address: "456 FC Road, Pune",
    system_capacity_kw: 3.5,
    order_amount: 245000,
    order_date: "2024-01-18"
  },
  "3": {
    id: "3",
    customer_name: "Amit Patel",
    consumer_number: "MSN001236",
    mobile_number: "9876543212",
    address: "789 Karve Road, Pune",
    system_capacity_kw: 7.0,
    order_amount: 490000,
    order_date: "2024-01-20"
  }
};

const CustomerDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<any>(null);

  useEffect(() => {
    if (id && MOCK_CUSTOMERS[id]) {
      setCustomer(MOCK_CUSTOMERS[id]);
    }
  }, [id]);

  const handleDelete = () => {
    toast.success("Customer deleted (Demo mode)");
    navigate("/customers");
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
          </div>
          <div className="flex gap-2">
            <Button variant="outline" disabled>
              <Edit className="mr-2 h-4 w-4" />
              Edit (Demo)
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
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
                <p className="font-medium">{customer.system_capacity_kw || "N/A"} kW</p>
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
    </DashboardLayout>
  );
};

export default CustomerDetail;
