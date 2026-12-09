import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import DataTable from "./DataTable";

export const COMPLEXITY = ["easy", "average", "hard"];
const empty = { title: "", description: "", effort_required: "", complexity: "" };
const controlCls = "w-full rounded-md border bg-background px-3 py-2 text-sm";

// value: [{ title, description, effort_required, complexity }]
export default function TaskListField({ label = "Tasks", required, value, onChange, preview = false }) {
  const rows = Array.isArray(value) ? value : [];
  const [open, setOpen] = useState(false);
  const [t, setT] = useState(empty);
  const [err, setErr] = useState("");
  const set = (k) => (e) => setT({ ...t, [k]: e.target.value });

  const add = () => {
    if (!t.title.trim()) { setErr("Title is required"); return; }
    onChange([
      ...rows,
      {
        title: t.title.trim(),
        description: t.description.trim(),
        effort_required: t.effort_required === "" ? null : Number(t.effort_required),
        complexity: t.complexity || null,
      },
    ]);
    setT(empty);
    setErr("");
    setOpen(false);
  };

  const remove = (i) => onChange(rows.filter((_, idx) => idx !== i));

  // Enter adds the task instead of submitting the whole form
  const onEnter = (e) => {
    if (e.key === "Enter" && e.target.tagName !== "TEXTAREA") { e.preventDefault(); add(); }
  };

  const columns = [
    { key: "title", header: "Title", className: "font-medium" },
    { key: "description", header: "Description" },
    { key: "effort_required", header: "Effort required" },
    { key: "complexity", header: "Complexity" },
    {
      key: "remove", header: "", className: "text-right",
      render: (_, i) => <Button type="button" variant="outline" size="sm" onClick={() => remove(i)}>Remove</Button>,
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label>{label}{required ? " *" : ""}</Label>
        <Button type="button" variant="outline" size="sm" disabled={preview} onClick={() => setOpen(!open)}>
          {open ? "Close" : "Add Task"}
        </Button>
      </div>

      {open && !preview && (
        <div className="space-y-3 rounded-md border p-3" onKeyDown={onEnter}>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-1 md:col-span-2">
              <Label className="text-xs">Title</Label>
              <Input value={t.title} onChange={set("title")} autoFocus />
            </div>
            <div className="space-y-1 md:col-span-2">
              <Label className="text-xs">Description</Label>
              <textarea className={controlCls} rows={2} value={t.description} onChange={set("description")} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Effort required</Label>
              <Input type="number" min="0" step="0.5" value={t.effort_required} onChange={set("effort_required")} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Complexity</Label>
              <select className={controlCls} value={t.complexity} onChange={set("complexity")}>
                <option value="">Select</option>
                {COMPLEXITY.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          {err && <p className="text-sm text-red-800">{err}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => { setOpen(false); setErr(""); }}>Cancel</Button>
            <Button type="button" size="sm" onClick={add}>Add</Button>
          </div>
        </div>
      )}

      {rows.length > 0 && <DataTable columns={columns} rows={rows} />}
    </div>
  );
}