import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export const WiringTab = ({ customerId }: { customerId: string }) => {
  const [wiring, setWiring] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    technician_name: "",
    start_date: "",
    end_date: "",
    pv_module_no: "",
    aggregate_capacity_kwp: "",
    inverter_type: "",
    ac_voltage: "",
    mounting_structure: "",
    dcdb: "",
    acdb: "",
    cables: "",
  });

  const fetchWiring = async () => {
    const { data } = await supabase
      .from("wiring_status")
      .select("*")
      .eq("customer_id", customerId)
      .maybeSingle();
    
    if (data) {
      setWiring(data);
      setFormData({
        technician_name: data.technician_name || "",
        start_date: data.start_date || "",
        end_date: data.end_date || "",
        pv_module_no: data.pv_module_no || "",
        aggregate_capacity_kwp: data.aggregate_capacity_kwp?.toString() || "",
        inverter_type: data.inverter_type || "",
        ac_voltage: data.ac_voltage || "",
        mounting_structure: data.mounting_structure || "",
        dcdb: data.dcdb || "",
        acdb: data.acdb || "",
        cables: data.cables || "",
      });
    }
  };

  useEffect(() => {
    fetchWiring();
  }, [customerId]);

  const handleSave = async () => {
    setIsLoading(true);
    const data: any = {
      technician_name: formData.technician_name || null,
      start_date: formData.start_date || null,
      end_date: formData.end_date || null,
      pv_module_no: formData.pv_module_no || null,
      aggregate_capacity_kwp: formData.aggregate_capacity_kwp ? parseFloat(formData.aggregate_capacity_kwp) : null,
      inverter_type: formData.inverter_type || null,
      ac_voltage: formData.ac_voltage || null,
      mounting_structure: formData.mounting_structure || null,
      dcdb: formData.dcdb || null,
      acdb: formData.acdb || null,
      cables: formData.cables || null,
      customer_id: customerId,
    };

    let error;
    if (wiring) {
      ({ error } = await supabase
        .from("wiring_status")
        .update(data)
        .eq("id", wiring.id));
    } else {
      ({ error } = await supabase
        .from("wiring_status")
        .insert([data]));
    }

    if (error) {
      toast.error("Failed to save wiring status");
    } else {
      toast.success("Wiring status saved");
      fetchWiring();
    }
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Wiring Status</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Technician Name</Label>
            <Input
              value={formData.technician_name}
              onChange={(e) => setFormData({ ...formData, technician_name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Start Date</Label>
            <Input
              type="date"
              value={formData.start_date}
              onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>End Date</Label>
            <Input
              type="date"
              value={formData.end_date}
              onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>PV Module No.</Label>
            <Input
              value={formData.pv_module_no}
              onChange={(e) => setFormData({ ...formData, pv_module_no: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Aggregate Capacity (kWp)</Label>
            <Input
              type="number"
              step="0.01"
              value={formData.aggregate_capacity_kwp}
              onChange={(e) => setFormData({ ...formData, aggregate_capacity_kwp: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Inverter Type</Label>
            <Input
              value={formData.inverter_type}
              onChange={(e) => setFormData({ ...formData, inverter_type: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>AC Voltage</Label>
            <Input
              value={formData.ac_voltage}
              onChange={(e) => setFormData({ ...formData, ac_voltage: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Mounting Structure</Label>
            <Input
              value={formData.mounting_structure}
              onChange={(e) => setFormData({ ...formData, mounting_structure: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>DCDB</Label>
            <Input
              value={formData.dcdb}
              onChange={(e) => setFormData({ ...formData, dcdb: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>ACDB</Label>
            <Input
              value={formData.acdb}
              onChange={(e) => setFormData({ ...formData, acdb: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Cables</Label>
            <Input
              value={formData.cables}
              onChange={(e) => setFormData({ ...formData, cables: e.target.value })}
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
