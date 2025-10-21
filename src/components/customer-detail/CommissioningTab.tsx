import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export const CommissioningTab = ({ customerId }: { customerId: string }) => {
  const [commissioning, setCommissioning] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    commissioning_report: "",
    subsidy_received_date: "",
  });

  const fetchCommissioning = async () => {
    const { data } = await supabase
      .from("commissioning")
      .select("*")
      .eq("customer_id", customerId)
      .single();
    
    if (data) {
      setCommissioning(data);
      setFormData({
        commissioning_report: data.commissioning_report || "",
        subsidy_received_date: data.subsidy_received_date || "",
      });
    }
  };

  useEffect(() => {
    fetchCommissioning();
  }, [customerId]);

  const handleSave = async () => {
    setIsLoading(true);
    const data = {
      ...formData,
      customer_id: customerId,
    };

    let error;
    if (commissioning) {
      ({ error } = await supabase
        .from("commissioning")
        .update(data)
        .eq("id", commissioning.id));
    } else {
      ({ error } = await supabase
        .from("commissioning")
        .insert([data]));
    }

    if (error) {
      toast.error("Failed to save commissioning data");
    } else {
      toast.success("Commissioning data saved");
      fetchCommissioning();
    }
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Commissioning - Final Stage</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Commissioning Report</Label>
            <Textarea
              value={formData.commissioning_report}
              onChange={(e) => setFormData({ ...formData, commissioning_report: e.target.value })}
              rows={5}
              placeholder="Enter commissioning report details..."
            />
          </div>
          <div className="space-y-2">
            <Label>Subsidy Received Date</Label>
            <Input
              type="date"
              value={formData.subsidy_received_date}
              onChange={(e) => setFormData({ ...formData, subsidy_received_date: e.target.value })}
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
