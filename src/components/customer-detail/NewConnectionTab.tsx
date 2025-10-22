import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const NewConnectionTab = ({ customerId }: { customerId: string }) => {
  const [records, setRecords] = useState<any[]>([]);
  const [newRecord, setNewRecord] = useState({
    document_name: "",
    submitted: false,
    upload_date: "",
    notes: "",
    done_by: "",
    handed_to: "",
    date: "",
  });

  const fetchRecords = async () => {
    const { data } = await supabase
      .from("new_connection")
      .select("*")
      .eq("customer_id", customerId);
    setRecords(data || []);
  };

  useEffect(() => {
    fetchRecords();
  }, [customerId]);

  const handleAdd = async () => {
    if (!newRecord.document_name) {
      toast.error("Document name is required");
      return;
    }

    const data = {
      document_name: newRecord.document_name,
      submitted: newRecord.submitted,
      upload_date: newRecord.upload_date,
      notes: newRecord.notes,
      done_by: newRecord.done_by,
      handed_to: newRecord.handed_to,
      date_handed: newRecord.date,
      customer_id: customerId,
    };

    const { error } = await supabase
      .from("new_connection")
      .insert([data]);

    if (error) {
      toast.error("Failed to add record");
    } else {
      toast.success("Record added");
      fetchRecords();
      setNewRecord({
        document_name: "",
        submitted: false,
        upload_date: "",
        notes: "",
        done_by: "",
        handed_to: "",
        date: "",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>New Connection</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Document Name</Label>
            <Input
              value={newRecord.document_name}
              onChange={(e) => setNewRecord({ ...newRecord, document_name: e.target.value })}
            />
          </div>
          <div className="space-y-2 flex items-end">
            <div className="flex items-center space-x-2">
              <Checkbox
                checked={newRecord.submitted}
                onCheckedChange={(checked) =>
                  setNewRecord({ ...newRecord, submitted: checked as boolean })
                }
              />
              <Label>Submitted</Label>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Upload Date</Label>
            <Input
              type="date"
              value={newRecord.upload_date}
              onChange={(e) => setNewRecord({ ...newRecord, upload_date: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Done By</Label>
            <Input
              value={newRecord.done_by}
              onChange={(e) => setNewRecord({ ...newRecord, done_by: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Handed To</Label>
            <Input
              value={newRecord.handed_to}
              onChange={(e) => setNewRecord({ ...newRecord, handed_to: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Date</Label>
            <Input
              type="date"
              value={newRecord.date}
              onChange={(e) => setNewRecord({ ...newRecord, date: e.target.value })}
            />
          </div>
          <div className="col-span-3 space-y-2">
            <Label>Notes</Label>
            <Textarea
              value={newRecord.notes}
              onChange={(e) => setNewRecord({ ...newRecord, notes: e.target.value })}
              rows={2}
            />
          </div>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Add Record
        </Button>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Document</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead>Upload Date</TableHead>
              <TableHead>Done By</TableHead>
              <TableHead>Handed To</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Notes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.map((record) => (
              <TableRow key={record.id}>
                <TableCell className="font-medium">{record.document_name}</TableCell>
                <TableCell>{record.submitted ? "Yes" : "No"}</TableCell>
                <TableCell>{record.upload_date || "-"}</TableCell>
                <TableCell>{record.done_by || "-"}</TableCell>
                <TableCell>{record.handed_to || "-"}</TableCell>
                <TableCell>{record.date || "-"}</TableCell>
                <TableCell>{record.notes || "-"}</TableCell>
              </TableRow>
            ))}
            {records.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground">
                  No records added yet
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};
