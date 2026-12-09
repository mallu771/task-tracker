import { useState } from "react";
import { Input } from "@/components/ui/input";
import FormCard, { Field, selectCls } from "../../../components/FormCard";
import { COMPLEXITY } from "../../../components/TaskListField";
import { insertChild } from "../../../api/tasks";

export default function AddChildTab({ parent, onCancel, onSaved }) {
  const [f, setF] = useState({ title: "", description: "", effortRequired: "", complexity: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async () => {
    await insertChild({
      parentId: parent.id,
      title: f.title.trim(),
      description: f.description.trim(),
      effortRequired: f.effortRequired,
      complexity: f.complexity,
    });
    onSaved("Child task added");
  };

  return (
    <FormCard title={`Add child task to #${parent.id}`} submitLabel="Add child" onSubmit={submit} onCancel={onCancel}>
      <p className="text-sm text-muted-foreground md:col-span-2">
        A child task is a small task with its own workflow ({parent.template_title} template), starting in its first state.
      </p>
      <Field label="Title" className="md:col-span-2"><Input value={f.title} onChange={set("title")} required autoFocus /></Field>
      <Field label="Description" className="md:col-span-2">
        <textarea className={selectCls} rows={3} value={f.description} onChange={set("description")} />
      </Field>
      <Field label="Effort required"><Input type="number" min="0" step="0.5" value={f.effortRequired} onChange={set("effortRequired")} /></Field>
      <Field label="Complexity">
        <select className={selectCls} value={f.complexity} onChange={set("complexity")}>
          <option value="">Select</option>
          {COMPLEXITY.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </Field>
    </FormCard>
  );
}