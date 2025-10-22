import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const InspectionQCTab = ({ customerId }: { customerId: string }) => {
  const [inspections, setInspections] = useState<any[]>([]);
  const [newInspection, setNewInspection] = useState({
    document: "",
    submitted: false,
    date: "",
    inward_no: "",
    qc_name: "",
    inspection_date: "",
    inspection_approval: "",
  });

  const fetchInspections = async () => {
    const { data } = await supabase
      .from("inspection_qc")
      .select("*")
      .eq("customer_id", customerId);
    setInspections(data || []);
  };

  useEffect(() => {
    fetchInspections();
  }, [customerId]);

  const handleAdd = async () => {
    if (!newInspection.document) {
      toast.error("Document name is required");
      return;
    }

    const data = {
      document_name: newInspection.document,
      submitted: newInspection.submitted,
      submission_date: newInspection.date,
      inward_no: newInspection.inward_no,
      qc_name: newInspection.qc_name,
      inspection_date: newInspection.inspection_date,
      inspection_approval: newInspection.inspection_approval === "yes",
      customer_id: customerId,
    };

    const { error } = await supabase
      .from("inspection_qc")
      .insert([data]);

    if (error) {
      toast.error("Failed to add inspection");
    } else {
      toast.success("Inspection added");
      fetchInspections();
      setNewInspection({
        document: "",
        submitted: false,
        date: "",
        inward_no: "",
        qc_name: "",
        inspection_date: "",
        inspection_approval: "",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Inspection QC</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Document</Label>
            <Input
              value={newInspection.document}
              onChange={(e) => setNewInspection({ ...newInspection, document: e.target.value })}
            />
          </div>
          <div className="space-y-2 flex items-end">
            <div className="flex items-center space-x-2">
              <Checkbox
                checked={newInspection.submitted}
                onCheckedChange={(checked) =>
                  setNewInspection({ ...newInspection, submitted: checked as boolean })
                }
              />
              <Label>Submitted</Label>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Date</Label>
            <Input
              type="date"
              value={newInspection.date}
              onChange={(e) => setNewInspection({ ...newInspection, date: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Inward No.</Label>
            <Input
              value={newInspection.inward_no}
              onChange={(e) => setNewInspection({ ...newInspection, inward_no: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>QC Name</Label>
            <Input
              value={newInspection.qc_name}
              onChange={(e) => setNewInspection({ ...newInspection, qc_name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Inspection Date</Label>
            <Input
              type="date"
              value={newInspection.inspection_date}
              onChange={(e) => setNewInspection({ ...newInspection, inspection_date: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Inspection Approval</Label>
            <Input
              value={newInspection.inspection_approval}
              onChange={(e) => setNewInspection({ ...newInspection, inspection_approval: e.target.value })}
            />
          </div>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Add Inspection
        </Button>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Document</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Inward No.</TableHead>
              <TableHead>QC Name</TableHead>
              <TableHead>Inspection Date</TableHead>
              <TableHead>Approved</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {inspections.map((inspection) => (
              <TableRow key={inspection.id}>
                <TableCell className="font-medium">{inspection.document}</TableCell>
                <TableCell>{inspection.submitted ? "Yes" : "No"}</TableCell>
                <TableCell>{inspection.date || "-"}</TableCell>
                <TableCell>{inspection.inward_no || "-"}</TableCell>
                <TableCell>{inspection.qc_name || "-"}</TableCell>
                <TableCell>{inspection.inspection_date || "-"}</TableCell>
                <TableCell>{inspection.inspection_approval || "-"}</TableCell>
              </TableRow>
            ))}
            {inspections.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground">
                  No inspections added yet
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};
