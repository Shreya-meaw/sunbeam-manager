import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Upload, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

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

  const handleMarkAllReceived = async () => {
    const { error } = await supabase
      .from("documents")
      .update({ upload_status: "received", upload_date: new Date().toISOString().split('T')[0] })
      .eq("customer_id", customerId);

    if (error) {
      toast.error("Failed to mark documents as received");
    } else {
      toast.success("All documents marked as received");
      fetchDocuments();
    }
  };

  const handleFileUpload = async (docId: string, file: File) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${customerId}/${docId}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('documents')
      .upload(fileName, file);

    if (uploadError) {
      toast.error("Failed to upload file");
      return;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('documents')
      .getPublicUrl(fileName);

    const { error: updateError } = await supabase
      .from("documents")
      .update({ file_url: publicUrl, upload_status: "uploaded", upload_date: new Date().toISOString().split('T')[0] })
      .eq("id", docId);

    if (updateError) {
      toast.error("Failed to update document");
    } else {
      toast.success("File uploaded successfully");
      fetchDocuments();
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Document Management</CardTitle>
        <Button onClick={handleMarkAllReceived} variant="outline" size="sm">
          <Check className="mr-2 h-4 w-4" />
          Mark All Received
        </Button>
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
          <div className="space-y-2 col-span-3">
            <Label>Notes</Label>
            <Textarea
              value={newDoc.notes}
              onChange={(e) => setNewDoc({ ...newDoc, notes: e.target.value })}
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
              <TableHead>Document</TableHead>
              <TableHead>Upload</TableHead>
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
                <TableCell>
                  <label htmlFor={`file-${doc.id}`} className="cursor-pointer">
                    <Button size="sm" variant="outline" asChild>
                      <span>
                        <Upload className="h-4 w-4" />
                      </span>
                    </Button>
                  </label>
                  <input
                    id={`file-${doc.id}`}
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(doc.id, file);
                    }}
                  />
                </TableCell>
                <TableCell>
                  <Badge variant={doc.upload_status === "received" || doc.upload_status === "uploaded" ? "default" : "secondary"}>
                    {doc.upload_status || "pending"}
                  </Badge>
                </TableCell>
                <TableCell>{doc.upload_date || "-"}</TableCell>
                <TableCell>{doc.done_by || "-"}</TableCell>
                <TableCell>{doc.submitted_to || "-"}</TableCell>
                <TableCell className="max-w-xs truncate">{doc.notes || "-"}</TableCell>
              </TableRow>
            ))}
            {documents.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground">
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
