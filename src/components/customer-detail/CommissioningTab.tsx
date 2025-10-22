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
  const [meterFitting, setMeterFitting] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [commissioningData, setCommissioningData] = useState({
    report_text: "",
    subsidy_received_date: "",
  });
  const [meterData, setMeterData] = useState({
    generation_meter_no: "",
    adani_meter_no: "",
    system_start_date: "",
  });

  const fetchData = async () => {
    const { data: commData } = await supabase
      .from("commissioning")
      .select("*")
      .eq("customer_id", customerId)
      .maybeSingle();

    if (commData) {
      setCommissioning(commData);
      setCommissioningData({
        report_text: commData.commissioning_report || "",
        subsidy_received_date: commData.subsidy_received_date || "",
      });
    }

    const { data: meterData } = await supabase
      .from("meter_fitting")
      .select("*")
      .eq("customer_id", customerId)
      .maybeSingle();

    if (meterData) {
      setMeterFitting(meterData);
      setMeterData({
        generation_meter_no: meterData.generation_meter_no || "",
        adani_meter_no: meterData.adani_meter_no || "",
        system_start_date: meterData.system_start_date || "",
      });
    }
  };

  useEffect(() => {
    fetchData();
  }, [customerId]);

  const handleSave = async () => {
    setIsLoading(true);

    const commData = {
      commissioning_report: commissioningData.report_text,
      subsidy_received_date: commissioningData.subsidy_received_date,
      customer_id: customerId,
    };

    let commError;
    if (commissioning) {
      ({ error: commError } = await supabase
        .from("commissioning")
        .update(commData)
        .eq("id", commissioning.id));
    } else {
      ({ error: commError } = await supabase
        .from("commissioning")
        .insert([commData]));
    }

    const mData = {
      ...meterData,
      customer_id: customerId,
    };

    let meterError;
    if (meterFitting) {
      ({ error: meterError } = await supabase
        .from("meter_fitting")
        .update(mData)
        .eq("id", meterFitting.id));
    } else {
      ({ error: meterError } = await supabase
        .from("meter_fitting")
        .insert([mData]));
    }

    if (commError || meterError) {
      toast.error("Failed to save data");
    } else {
      toast.success("Data saved successfully");
      fetchData();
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
          <div className="text-lg font-semibold">Meter Fitting</div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Generation Meter No.</Label>
              <Input
                value={meterData.generation_meter_no}
                onChange={(e) => setMeterData({ ...meterData, generation_meter_no: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Adani Meter No.</Label>
              <Input
                value={meterData.adani_meter_no}
                onChange={(e) => setMeterData({ ...meterData, adani_meter_no: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>System Start Date</Label>
              <Input
                type="date"
                value={meterData.system_start_date}
                onChange={(e) => setMeterData({ ...meterData, system_start_date: e.target.value })}
              />
            </div>
          </div>

          <div className="text-lg font-semibold mt-6">Commissioning Report</div>
          <div className="space-y-2">
            <Label>Report Details</Label>
            <Textarea
              value={commissioningData.report_text}
              onChange={(e) => setCommissioningData({ ...commissioningData, report_text: e.target.value })}
              rows={5}
              placeholder="Enter commissioning report details..."
            />
          </div>
          <div className="space-y-2">
            <Label>Subsidy Received Date</Label>
            <Input
              type="date"
              value={commissioningData.subsidy_received_date}
              onChange={(e) => setCommissioningData({ ...commissioningData, subsidy_received_date: e.target.value })}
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
