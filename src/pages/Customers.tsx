import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Search, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Customer {
  id: string;
  customer_name: string;
  consumer_number: string;
  mobile_number: string;
  address: string;
  system_capacity: number;
  order_amount: number;
  order_date: string;
}

const MOCK_CUSTOMERS: Customer[] = [
  {
    id: "1",
    customer_name: "Rajesh Kumar",
    consumer_number: "MSN001234",
    mobile_number: "9876543210",
    address: "123 MG Road, Pune",
    system_capacity: 5.0,
    order_amount: 350000,
    order_date: "2024-01-15"
  },
  {
    id: "2",
    customer_name: "Priya Sharma",
    consumer_number: "MSN001235",
    mobile_number: "9876543211",
    address: "456 FC Road, Pune",
    system_capacity: 3.5,
    order_amount: 245000,
    order_date: "2024-01-18"
  },
  {
    id: "3",
    customer_name: "Amit Patel",
    consumer_number: "MSN001236",
    mobile_number: "9876543212",
    address: "789 Karve Road, Pune",
    system_capacity: 7.0,
    order_amount: 490000,
    order_date: "2024-01-20"
  }
];

const Customers = () => {
  const [customers] = useState<Customer[]>(MOCK_CUSTOMERS);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const filteredCustomers = customers.filter((customer) =>
    customer.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.consumer_number?.toLowerCase().includes(searchQuery.toLowerCase())
  );


  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Customers</h1>
            <p className="text-muted-foreground">Manage your solar project customers</p>
          </div>
          <Button disabled>
            <Plus className="mr-2 h-4 w-4" />
            Add Customer (Demo)
          </Button>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name or consumer number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="grid gap-4">
          {filteredCustomers.map((customer) => (
            <Card key={customer.id} className="transition-all hover:shadow-md">
              <CardContent className="flex items-center justify-between p-6">
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold">{customer.customer_name}</h3>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>Consumer: {customer.consumer_number || "N/A"}</span>
                    <span>Mobile: {customer.mobile_number}</span>
                    <span>Capacity: {customer.system_capacity} kW</span>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/customers/${customer.id}`)}
                >
                  <Eye className="mr-2 h-4 w-4" />
                  View Details
                </Button>
              </CardContent>
            </Card>
          ))}

          {filteredCustomers.length === 0 && (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <p className="text-muted-foreground">No customers found</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Customers;
