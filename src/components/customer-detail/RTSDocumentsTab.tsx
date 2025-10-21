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

const RTS_STAGES = [
  "RTS Docs Upload",
  "Work Completion Report",
  "Annexure-I",
  "Declaration of DCR"
];

export const RTSDocumentsTab = ({ customerId }: { customerId: string }) => {
  const [documents, setDocuments] = useState<any[]>([]);
  const [newDoc, setNewDoc] = useState({
    document_stage: "",
    remark: "",
    uploaded: false,
    upload_date: "",
  });

  const fetchDocuments = async () => {
    const { data } = await supabase
      .from("rts_documents")
      .select("*")
      .eq("customer_id", customerId);
    setDocuments(data || []);
  };

  useEffect(() => {
    fetchDocuments();
  }, [customerId]);

  const handleAdd = async () => {
    if (!newDoc.document_stage) {
      toast.error("Document stage is required");
      return;
    }

    const { error } = await supabase
      .from("rts_documents")
      .insert([{ ...newDoc, customer_id: customerId }]);

    if (error) {
      toast.error("Failed to add document");
    } else {
      toast.success("Document added");
      fetchDocuments();
      setNewDoc({
        document_stage: "",
        remark: "",
        uploaded: false,
        upload_date: "",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>RTS Documents Upload</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Document/Stage</Label>
            <select
              className="w-full h-10 px-3 rounded-md border border-input bg-background"
              value={newDoc.document_stage}
              onChange={(e) => setNewDoc({ ...newDoc, document_stage: e.target.value })}
            >
              <option value="">Select stage</option>
              {RTS_STAGES.map(stage => (
                <option key={stage} value={stage}>{stage}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2 flex items-end">
            <div className="flex items-center space-x-2">
              <Checkbox
                checked={newDoc.uploaded}
                onCheckedChange={(checked) =>
                  setNewDoc({ ...newDoc, uploaded: checked as boolean })
                }
              />
              <Label>Uploaded</Label>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Upload Date</Label>
            <Input
              type="date"
              value={newDoc.upload_date}
              onChange={(e) => setNewDoc({ ...newDoc, upload_date: e.target.value })}
            />
          </div>
          <div className="col-span-3 space-y-2">
            <Label>Remark</Label>
            <Textarea
              value={newDoc.remark}
              onChange={(e) => setNewDoc({ ...newDoc, remark: e.target.value })}
              rows={2}
            />
          </div>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Add Document
        </Button>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Document/Stage</TableHead>
              <TableHead>Uploaded</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Remark</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {documents.map((doc) => (
              <TableRow key={doc.id}>
                <TableCell className="font-medium">{doc.document_stage}</TableCell>
                <TableCell>{doc.uploaded ? "Yes" : "No"}</TableCell>
                <TableCell>{doc.upload_date || "-"}</TableCell>
                <TableCell>{doc.remark || "-"}</TableCell>
              </TableRow>
            ))}
            {documents.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  No documents added yet
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};
