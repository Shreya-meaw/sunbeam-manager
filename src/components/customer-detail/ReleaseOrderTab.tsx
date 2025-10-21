import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export const ReleaseOrderTab = ({ customerId }: { customerId: string }) => {
  const [releaseOrder, setReleaseOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    release_date: "",
    release_number: "",
  });

  const fetchReleaseOrder = async () => {
    const { data } = await supabase
      .from("release_order")
      .select("*")
      .eq("customer_id", customerId)
      .single();
    
    if (data) {
      setReleaseOrder(data);
      setFormData({
        release_date: data.release_date || "",
        release_number: data.release_number || "",
      });
    }
  };

  useEffect(() => {
    fetchReleaseOrder();
  }, [customerId]);

  const handleSave = async () => {
    setIsLoading(true);
    const data = {
      ...formData,
      customer_id: customerId,
    };

    let error;
    if (releaseOrder) {
      ({ error } = await supabase
        .from("release_order")
        .update(data)
        .eq("id", releaseOrder.id));
    } else {
      ({ error } = await supabase
        .from("release_order")
        .insert([data]));
    }

    if (error) {
      toast.error("Failed to save release order");
    } else {
      toast.success("Release order saved");
      fetchReleaseOrder();
    }
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Release Order</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Release Date</Label>
            <Input
              type="date"
              value={formData.release_date}
              onChange={(e) => setFormData({ ...formData, release_date: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Release Number</Label>
            <Input
              value={formData.release_number}
              onChange={(e) => setFormData({ ...formData, release_number: e.target.value })}
            />
          </div>
        </div>
        <Button onClick={handleSave} disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save
        </Button>
      </CardContent>
    </Card>
  );
};
