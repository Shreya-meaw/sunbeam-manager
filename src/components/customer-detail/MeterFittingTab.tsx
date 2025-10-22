import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export const MeterFittingTab = ({ customerId }: { customerId: string }) => {
  const [meterFitting, setMeterFitting] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    date: "",
    generation_meter_no: "",
    adani_meter_no: "",
    system_start_date: "",
  });

  const fetchMeterFitting = async () => {
    const { data } = await supabase
      .from("meter_fitting")
      .select("*")
      .eq("customer_id", customerId)
      .maybeSingle();
    
    if (data) {
      setMeterFitting(data);
      setFormData({
        date: data.fitting_date || "",
        generation_meter_no: data.generation_meter_no || "",
        adani_meter_no: data.adani_meter_no || "",
        system_start_date: data.system_start_date || "",
      });
    }
  };

  useEffect(() => {
    fetchMeterFitting();
  }, [customerId]);

  const handleSave = async () => {
    setIsLoading(true);
    const data = {
      fitting_date: formData.date,
      generation_meter_no: formData.generation_meter_no,
      adani_meter_no: formData.adani_meter_no,
      system_start_date: formData.system_start_date,
      customer_id: customerId,
    };

    let error;
    if (meterFitting) {
      ({ error } = await supabase
        .from("meter_fitting")
        .update(data)
        .eq("id", meterFitting.id));
    } else {
      ({ error } = await supabase
        .from("meter_fitting")
        .insert([data]));
    }

    if (error) {
      toast.error("Failed to save meter fitting");
    } else {
      toast.success("Meter fitting saved");
      fetchMeterFitting();
    }
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Meter Fitting</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Date</Label>
            <Input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>System Start Date</Label>
            <Input
              type="date"
              value={formData.system_start_date}
              onChange={(e) => setFormData({ ...formData, system_start_date: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Generation Meter No.</Label>
            <Input
              value={formData.generation_meter_no}
              onChange={(e) => setFormData({ ...formData, generation_meter_no: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Adani Meter No.</Label>
            <Input
              value={formData.adani_meter_no}
              onChange={(e) => setFormData({ ...formData, adani_meter_no: e.target.value })}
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
