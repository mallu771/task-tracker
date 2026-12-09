import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import DataTable from "../../../components/DataTable";

const fmt = (v) => (v ? new Date(v).toLocaleString() : "—");

function Row({ label, children, wide }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="whitespace-pre-wrap text-sm">{children || "—"}</div>
    </div>
  );
}

export default function ViewTab({ task, childTasks }) {
  const nav = useNavigate();

  const columns = [
    { key: "id", header: "ID" },
    { key: "title", header: "Title", className: "font-medium" },
    { key: "state_name", header: "State", render: (c) => <Badge variant={c.is_final ? "secondary" : "default"}>{c.state_name}</Badge> },
    { key: "assigned_name", header: "Assigned To", render: (c) => c.assigned_name || "—" },
    { key: "completion_percent", header: "Progress", render: (c) => `${c.completion_percent}%` },
    {
      key: "action", header: "Action", className: "text-right",
      render: (c) => <Button size="sm" variant="outline" onClick={() => nav(`/tasks/${c.id}`)}>View</Button>,
    },
  ];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle>Task details</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Row label="Task key">{task.project_key}-{task.id}</Row>
          <Row label="State">{task.state_name}</Row>
          <Row label="Project">{task.project_name}</Row>
          <Row label="Template">{task.template_title}</Row>
          <Row label="Title" wide>{task.title}</Row>
          <Row label="Description" wide>{task.description}</Row>
          <Row label="Task complete date">{task.task_complete_date}</Row>
          <Row label="Complexity">{task.complexity}</Row>
          <Row label="Effort required">{task.effort_required}</Row>
          <Row label="Progress (child tasks finished)">{`${task.completion_percent}%`}</Row>
          <Row label="Artifact" wide>{task.artifact}</Row>
          <Row label="Finish description" wide>{task.finish_description}</Row>
          <Row label="Locked">{task.is_locked ? "Yes" : "No"}</Row>
          <Row label="Parent task">{task.parent_id ? `#${task.parent_id} ${task.parent_title}` : null}</Row>
          <Row label="Created">{fmt(task.created_at)}</Row>
          <Row label="Updated">{fmt(task.updated_at)}</Row>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Child tasks ({childTasks.length})</CardTitle></CardHeader>
        <CardContent>
          <DataTable columns={columns} rows={childTasks} emptyText="No child tasks yet. Use the Add Child tab." />
        </CardContent>
      </Card>
    </div>
  );
}