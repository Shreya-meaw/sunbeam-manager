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

const CHECKLIST_TASKS = [
  "New Connection",
  "Email & Mobile Update",
  "Load Extension",
  "PV Application",
  "Net Meter (NP) Application"
];

export const ChecklistTab = ({ customerId }: { customerId: string }) => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [newTask, setNewTask] = useState({
    task_name: "",
    remark: "",
    status: "pending",
    done_by: "",
    completion_date: "",
  });

  const fetchTasks = async () => {
    const { data } = await supabase
      .from("solar_checklist")
      .select("*")
      .eq("customer_id", customerId);
    setTasks(data || []);
  };

  useEffect(() => {
    fetchTasks();
  }, [customerId]);

  const handleAdd = async () => {
    if (!newTask.task_name) {
      toast.error("Task name is required");
      return;
    }

    const data: any = { ...newTask, customer_id: customerId };

    const { error } = await supabase
      .from("solar_checklist")
      .insert([data]);

    if (error) {
      toast.error("Failed to add task");
    } else {
      toast.success("Task added");
      fetchTasks();
      setNewTask({
        task_name: "",
        remark: "",
        status: "pending",
        done_by: "",
        completion_date: "",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-destructive/10 text-destructive";
      case "in_progress":
        return "bg-warning/10 text-warning";
      case "completed":
        return "bg-success/10 text-success";
      default:
        return "";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Solar Process Start Checklist</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Task Name</Label>
            <select
              className="w-full h-10 px-3 rounded-md border border-input bg-background"
              value={newTask.task_name}
              onChange={(e) => setNewTask({ ...newTask, task_name: e.target.value })}
            >
              <option value="">Select task</option>
              {CHECKLIST_TASKS.map(task => (
                <option key={task} value={task}>{task}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select
              value={newTask.status}
              onValueChange={(value) => setNewTask({ ...newTask, status: value })}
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
              value={newTask.done_by}
              onChange={(e) => setNewTask({ ...newTask, done_by: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Completion Date</Label>
            <Input
              type="date"
              value={newTask.completion_date}
              onChange={(e) => setNewTask({ ...newTask, completion_date: e.target.value })}
            />
          </div>
          <div className="col-span-2 space-y-2">
            <Label>Remark</Label>
            <Textarea
              value={newTask.remark}
              onChange={(e) => setNewTask({ ...newTask, remark: e.target.value })}
              rows={1}
            />
          </div>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Add Task
        </Button>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Task</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Done By</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Remark</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tasks.map((task) => (
              <TableRow key={task.id}>
                <TableCell className="font-medium">{task.task_name}</TableCell>
                <TableCell>
                  <Badge className={getStatusColor(task.status)}>
                    {task.status.replace("_", " ").toUpperCase()}
                  </Badge>
                </TableCell>
                <TableCell>{task.done_by || "-"}</TableCell>
                <TableCell>{task.completion_date || "-"}</TableCell>
                <TableCell>{task.remark || "-"}</TableCell>
              </TableRow>
            ))}
            {tasks.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No tasks added yet
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};
