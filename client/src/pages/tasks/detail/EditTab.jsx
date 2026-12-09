import { useState } from "react";
import { Input } from "@/components/ui/input";
import FormCard, { Field, selectCls } from "../../../components/FormCard";
import { COMPLEXITY } from "../../../components/TaskListField";
import { updateTask } from "../../../api/tasks";

export default function EditTab({ task, onCancel, onSaved }) {
  const [f, setF] = useState({
    title: task.title ?? "",
    description: task.description ?? "",
    taskCompleteDate: task.task_complete_date ?? "",
    complexity: task.complexity ?? "",
    effortRequired: task.effort_required ?? "",
    artifact: task.artifact ?? "",
    finishDescription: task.finish_description ?? "",
  });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async () => {
    await updateTask({ taskId: task.id, ...f, via: "Edit" });
    onSaved("Task updated");
  };

  return (
    <FormCard title="Edit task" submitLabel="Save changes" onSubmit={submit} onCancel={onCancel}>
      <Field label="Title" className="md:col-span-2"><Input value={f.title} onChange={set("title")} required autoFocus /></Field>
      <Field label="Description" className="md:col-span-2">
        <textarea className={selectCls} rows={3} value={f.description} onChange={set("description")} />
      </Field>
      <Field label="Task complete date"><Input type="date" value={f.taskCompleteDate} onChange={set("taskCompleteDate")} /></Field>
      <Field label="Complexity">
        <select className={selectCls} value={f.complexity} onChange={set("complexity")}>
          <option value="">Not set</option>
          {COMPLEXITY.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Effort required"><Input type="number" min="0" step="0.5" value={f.effortRequired} onChange={set("effortRequired")} /></Field>
      <Field label="Artifact"><Input value={f.artifact} onChange={set("artifact")} /></Field>
      <Field label="Finish description" className="md:col-span-2">
        <textarea className={selectCls} rows={3} value={f.finishDescription} onChange={set("finishDescription")} />
      </Field>
    </FormCard>
  );
}