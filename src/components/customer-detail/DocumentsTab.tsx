import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const DOCUMENT_TYPES = [
  "Aadhaar Card",
  "Light Bill",
  "7/12 & Index 2",
  "Undertaking Letter",
  "Notary"
];

export const DocumentsTab = ({ customerId }: { customerId: string }) => {
  const [documents, setDocuments] = useState<any[]>([]);
  const [newDoc, setNewDoc] = useState({
    document_name: "",
    upload_status: "",
    upload_date: "",
    notes: "",
    done_by: "",
    submitted_to: "",
  });

  const fetchDocuments = async () => {
    const { data } = await supabase
      .from("documents")
      .select("*")
      .eq("customer_id", customerId);
    setDocuments(data || []);
  };

  useEffect(() => {
    fetchDocuments();
  }, [customerId]);

  const handleAdd = async () => {
    if (!newDoc.document_name) {
      toast.error("Document name is required");
      return;
    }

    const { error } = await supabase
      .from("documents")
      .insert([{ ...newDoc, customer_id: customerId }]);

    if (error) {
      toast.error("Failed to add document");
    } else {
      toast.success("Document added");
      fetchDocuments();
      setNewDoc({
        document_name: "",
        upload_status: "",
        upload_date: "",
        notes: "",
        done_by: "",
        submitted_to: "",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Document Management</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Document Name</Label>
            <select
              className="w-full h-10 px-3 rounded-md border border-input bg-background"
              value={newDoc.document_name}
              onChange={(e) => setNewDoc({ ...newDoc, document_name: e.target.value })}
            >
              <option value="">Select document</option>
              {DOCUMENT_TYPES.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label>Upload Status</Label>
            <Input
              value={newDoc.upload_status}
              onChange={(e) => setNewDoc({ ...newDoc, upload_status: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Upload Date</Label>
            <Input
              type="date"
              value={newDoc.upload_date}
              onChange={(e) => setNewDoc({ ...newDoc, upload_date: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Done By</Label>
            <Input
              value={newDoc.done_by}
              onChange={(e) => setNewDoc({ ...newDoc, done_by: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Submitted To</Label>
            <Input
              value={newDoc.submitted_to}
              onChange={(e) => setNewDoc({ ...newDoc, submitted_to: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea
              value={newDoc.notes}
              onChange={(e) => setNewDoc({ ...newDoc, notes: e.target.value })}
              rows={1}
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
              <TableHead>Document</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Upload Date</TableHead>
              <TableHead>Done By</TableHead>
              <TableHead>Submitted To</TableHead>
              <TableHead>Notes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {documents.map((doc) => (
              <TableRow key={doc.id}>
                <TableCell className="font-medium">{doc.document_name}</TableCell>
                <TableCell>{doc.upload_status || "-"}</TableCell>
                <TableCell>{doc.upload_date || "-"}</TableCell>
                <TableCell>{doc.done_by || "-"}</TableCell>
                <TableCell>{doc.submitted_to || "-"}</TableCell>
                <TableCell>{doc.notes || "-"}</TableCell>
              </TableRow>
            ))}
            {documents.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">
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
