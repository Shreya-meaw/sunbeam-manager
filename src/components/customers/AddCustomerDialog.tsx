import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { z } from "zod";

const customerSchema = z.object({
  customer_name: z.string().min(2, "Name must be at least 2 characters"),
  consumer_number: z.string().optional(),
  mobile_number: z.string().min(10, "Mobile number must be at least 10 digits"),
  address: z.string().optional(),
  system_capacity_kw: z.number().positive("Capacity must be positive").optional(),
  order_amount: z.number().positive("Amount must be positive").optional(),
  order_date: z.string().optional(),
});

interface AddCustomerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export const AddCustomerDialog = ({ open, onOpenChange, onSuccess }: AddCustomerDialogProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    customer_name: "",
    consumer_number: "",
    mobile_number: "",
    address: "",
    system_capacity: "",
    order_amount: "",
    order_date: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const data = {
        customer_name: formData.customer_name,
        consumer_number: formData.consumer_number || null,
        mobile_number: formData.mobile_number,
        address: formData.address || null,
        system_capacity: formData.system_capacity ? parseFloat(formData.system_capacity) : null,
        order_amount: formData.order_amount ? parseFloat(formData.order_amount) : null,
        order_date: formData.order_date || null,
        created_by: user.id,
      };

      customerSchema.parse(data);

      setIsLoading(true);

      const { error } = await supabase.from("customers").insert([data]);

      if (error) throw error;

      toast.success("Customer added successfully!");
      onOpenChange(false);
      setFormData({
        customer_name: "",
        consumer_number: "",
        mobile_number: "",
        address: "",
        system_capacity: "",
        order_amount: "",
        order_date: "",
      });
      onSuccess();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            fieldErrors[err.path[0].toString()] = err.message;
          }
        });
        setErrors(fieldErrors);
      } else {
        toast.error("Failed to add customer");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Customer</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="customer_name">Customer Name *</Label>
              <Input
                id="customer_name"
                value={formData.customer_name}
                onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                disabled={isLoading}
              />
              {errors.customer_name && <p className="text-sm text-destructive">{errors.customer_name}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="consumer_number">Consumer Number</Label>
              <Input
                id="consumer_number"
                value={formData.consumer_number}
                onChange={(e) => setFormData({ ...formData, consumer_number: e.target.value })}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="mobile_number">Mobile Number *</Label>
              <Input
                id="mobile_number"
                value={formData.mobile_number}
                onChange={(e) => setFormData({ ...formData, mobile_number: e.target.value })}
                disabled={isLoading}
              />
              {errors.mobile_number && <p className="text-sm text-destructive">{errors.mobile_number}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="system_capacity">System Capacity (kW)</Label>
              <Input
                id="system_capacity"
                type="number"
                step="0.01"
                value={formData.system_capacity}
                onChange={(e) => setFormData({ ...formData, system_capacity: e.target.value })}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="order_amount">Order Amount</Label>
              <Input
                id="order_amount"
                type="number"
                step="0.01"
                value={formData.order_amount}
                onChange={(e) => setFormData({ ...formData, order_amount: e.target.value })}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="order_date">Order Date</Label>
              <Input
                id="order_date"
                type="date"
                value={formData.order_date}
                onChange={(e) => setFormData({ ...formData, order_date: e.target.value })}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Textarea
              id="address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              disabled={isLoading}
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Add Customer
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
