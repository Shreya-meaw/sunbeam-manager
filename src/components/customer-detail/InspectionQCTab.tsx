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
    document_name: "",
    submitted: false,
    submission_date: "",
    inward_no: "",
    qc_name: "",
    inspection_date: "",
    inspection_approval: false,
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
    if (!newInspection.document_name) {
      toast.error("Document name is required");
      return;
    }

    const { error } = await supabase
      .from("inspection_qc")
      .insert([{ ...newInspection, customer_id: customerId }]);

    if (error) {
      toast.error("Failed to add inspection");
    } else {
      toast.success("Inspection added");
      fetchInspections();
      setNewInspection({
        document_name: "",
        submitted: false,
        submission_date: "",
        inward_no: "",
        qc_name: "",
        inspection_date: "",
        inspection_approval: false,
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
            <Label>Document Name</Label>
            <Input
              value={newInspection.document_name}
              onChange={(e) => setNewInspection({ ...newInspection, document_name: e.target.value })}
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
            <Label>Submission Date</Label>
            <Input
              type="date"
              value={newInspection.submission_date}
              onChange={(e) => setNewInspection({ ...newInspection, submission_date: e.target.value })}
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
          <div className="space-y-2 flex items-end">
            <div className="flex items-center space-x-2">
              <Checkbox
                checked={newInspection.inspection_approval}
                onCheckedChange={(checked) =>
                  setNewInspection({ ...newInspection, inspection_approval: checked as boolean })
                }
              />
              <Label>Inspection Approved</Label>
            </div>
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
                <TableCell className="font-medium">{inspection.document_name}</TableCell>
                <TableCell>{inspection.submitted ? "Yes" : "No"}</TableCell>
                <TableCell>{inspection.submission_date || "-"}</TableCell>
                <TableCell>{inspection.inward_no || "-"}</TableCell>
                <TableCell>{inspection.qc_name || "-"}</TableCell>
                <TableCell>{inspection.inspection_date || "-"}</TableCell>
                <TableCell>{inspection.inspection_approval ? "Yes" : "No"}</TableCell>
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
