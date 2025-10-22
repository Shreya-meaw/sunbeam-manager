import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const COMPLETION_DOCS = [
  "Model Agreement",
  "Completion Report",
  "Sanction Letter",
  "WCR",
  "Annexure",
  "DCR",
  "Test Reports",
  "Diagrams"
];

export const CompletionReportTab = ({ customerId }: { customerId: string }) => {
  const [reports, setReports] = useState<any[]>([]);
  const [newReport, setNewReport] = useState({
    document_name: "",
    remark: "",
    status: "pending",
    done_by: "",
    date: "",
  });

  const fetchReports = async () => {
    const { data } = await supabase
      .from("completion_report")
      .select("*")
      .eq("customer_id", customerId);
    setReports(data || []);
  };

  useEffect(() => {
    fetchReports();
  }, [customerId]);

  const handleAdd = async () => {
    if (!newReport.document_name) {
      toast.error("Document name is required");
      return;
    }

    const data: any = { 
      document_name: newReport.document_name,
      remark: newReport.remark,
      status: newReport.status,
      done_by: newReport.done_by,
      completion_date: newReport.date,
      customer_id: customerId 
    };
    const { error } = await supabase
      .from("completion_report")
      .insert([data]);

    if (error) {
      toast.error("Failed to add report");
    } else {
      toast.success("Report added");
      fetchReports();
      setNewReport({
        document_name: "",
        remark: "",
        status: "pending",
        done_by: "",
        date: "",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-orange-100 text-orange-700";
      case "in_progress":
        return "bg-blue-100 text-blue-700";
      case "completed":
        return "bg-green-100 text-green-700";
      default:
        return "";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Completion Report</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Document Name</Label>
            <select
              className="w-full h-10 px-3 rounded-md border border-input bg-background"
              value={newReport.document_name}
              onChange={(e) => setNewReport({ ...newReport, document_name: e.target.value })}
            >
              <option value="">Select document</option>
              {COMPLETION_DOCS.map(doc => (
                <option key={doc} value={doc}>{doc}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select
              value={newReport.status}
              onValueChange={(value) => setNewReport({ ...newReport, status: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Done By</Label>
            <Input
              value={newReport.done_by}
              onChange={(e) => setNewReport({ ...newReport, done_by: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Date</Label>
            <Input
              type="date"
              value={newReport.date}
              onChange={(e) => setNewReport({ ...newReport, date: e.target.value })}
            />
          </div>
          <div className="col-span-2 space-y-2">
            <Label>Remark</Label>
            <Textarea
              value={newReport.remark}
              onChange={(e) => setNewReport({ ...newReport, remark: e.target.value })}
              rows={1}
            />
          </div>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Add Report
        </Button>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Document</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Done By</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Remark</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reports.map((report) => (
              <TableRow key={report.id}>
                <TableCell className="font-medium">{report.document_name}</TableCell>
                <TableCell>
                  <Badge className={getStatusColor(report.status)}>
                    {report.status.replace("_", " ").toUpperCase()}
                  </Badge>
                </TableCell>
                <TableCell>{report.done_by || "-"}</TableCell>
                <TableCell>{report.date || "-"}</TableCell>
                <TableCell>{report.remark || "-"}</TableCell>
              </TableRow>
            ))}
            {reports.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No reports added yet
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};
