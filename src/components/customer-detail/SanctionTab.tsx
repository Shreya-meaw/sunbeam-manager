import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export const SanctionTab = ({ customerId }: { customerId: string }) => {
  const [sanction, setSanction] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    sanction_number: "",
    kw: "",
    sanction_date: "",
  });

  const fetchSanction = async () => {
    const { data } = await supabase
      .from("sanction")
      .select("*")
      .eq("customer_id", customerId)
      .single();
    
    if (data) {
      setSanction(data);
      setFormData({
        sanction_number: data.sanction_number || "",
        kw: data.kw?.toString() || "",
        sanction_date: data.sanction_date || "",
      });
    }
  };

  useEffect(() => {
    fetchSanction();
  }, [customerId]);

  const handleSave = async () => {
    setIsLoading(true);
    const data: any = {
      ...formData,
      kw: formData.kw ? parseFloat(formData.kw) : null,
      customer_id: customerId,
    };

    let error;
    if (sanction) {
      ({ error } = await supabase
        .from("sanction")
        .update(data)
        .eq("id", sanction.id));
    } else {
      ({ error } = await supabase
        .from("sanction")
        .insert([data]));
    }

    if (error) {
      toast.error("Failed to save sanction data");
    } else {
      toast.success("Sanction data saved");
      fetchSanction();
    }
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sanction Details</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Sanction Number</Label>
            <Input
              value={formData.sanction_number}
              onChange={(e) => setFormData({ ...formData, sanction_number: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>kW</Label>
            <Input
              type="number"
              step="0.01"
              value={formData.kw}
              onChange={(e) => setFormData({ ...formData, kw: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Sanction Date</Label>
            <Input
              type="date"
              value={formData.sanction_date}
              onChange={(e) => setFormData({ ...formData, sanction_date: e.target.value })}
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
