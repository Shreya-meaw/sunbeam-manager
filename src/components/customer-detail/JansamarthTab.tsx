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

const JANSAMARTH_DOCS = [
  "Aadhaar",
  "PAN",
  "Light Bill",
  "Vendor Feasibility Letter",
  "Sanction Letter",
  "Quotation",
  "Cash Receipt"
];

export const JansamarthTab = ({ customerId }: { customerId: string }) => {
  const [documents, setDocuments] = useState<any[]>([]);
  const [newDoc, setNewDoc] = useState({
    document_name: "",
    submitted: false,
    handed_to: "",
    in_hand_to_consumer: false,
    for_submitting_bank: false,
    date: "",
  });

  const fetchDocuments = async () => {
    const { data } = await supabase
      .from("jansamarth_documents")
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

    const data = {
      document_name: newDoc.document_name,
      submitted: newDoc.submitted,
      handed_to: newDoc.handed_to,
      in_hand_to_consumer: newDoc.in_hand_to_consumer,
      for_submitting_bank: newDoc.for_submitting_bank ? "Yes" : "No",
      submission_date: newDoc.date,
      customer_id: customerId,
    };

    const { error } = await supabase
      .from("jansamarth_documents")
      .insert([data]);

    if (error) {
      toast.error("Failed to add document");
    } else {
      toast.success("Document added");
      fetchDocuments();
      setNewDoc({
        document_name: "",
        submitted: false,
        handed_to: "",
        in_hand_to_consumer: false,
        for_submitting_bank: false,
        date: "",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Jansamarth Documents</CardTitle>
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
              {JANSAMARTH_DOCS.map(doc => (
                <option key={doc} value={doc}>{doc}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2 flex items-end">
            <div className="flex items-center space-x-2">
              <Checkbox
                checked={newDoc.submitted}
                onCheckedChange={(checked) =>
                  setNewDoc({ ...newDoc, submitted: checked as boolean })
                }
              />
              <Label>Submitted</Label>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Date</Label>
            <Input
              type="date"
              value={newDoc.date}
              onChange={(e) => setNewDoc({ ...newDoc, date: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Handed To</Label>
            <Input
              value={newDoc.handed_to}
              onChange={(e) => setNewDoc({ ...newDoc, handed_to: e.target.value })}
            />
          </div>
          <div className="space-y-2 flex items-end">
            <div className="flex items-center space-x-2">
              <Checkbox
                checked={newDoc.in_hand_to_consumer}
                onCheckedChange={(checked) =>
                  setNewDoc({ ...newDoc, in_hand_to_consumer: checked as boolean })
                }
              />
              <Label>In Hand to Consumer</Label>
            </div>
          </div>
          <div className="space-y-2 flex items-end">
            <div className="flex items-center space-x-2">
              <Checkbox
                checked={newDoc.for_submitting_bank}
                onCheckedChange={(checked) =>
                  setNewDoc({ ...newDoc, for_submitting_bank: checked as boolean })
                }
              />
              <Label>For Submitting Bank</Label>
            </div>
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
              <TableHead>Submitted</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Handed To</TableHead>
              <TableHead>In Hand</TableHead>
              <TableHead>Bank</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {documents.map((doc) => (
              <TableRow key={doc.id}>
                <TableCell className="font-medium">{doc.document_name}</TableCell>
                <TableCell>{doc.submitted ? "Yes" : "No"}</TableCell>
                <TableCell>{doc.date || "-"}</TableCell>
                <TableCell>{doc.handed_to || "-"}</TableCell>
                <TableCell>{doc.in_hand_to_consumer ? "Yes" : "No"}</TableCell>
                <TableCell>{doc.for_submitting_bank ? "Yes" : "No"}</TableCell>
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
