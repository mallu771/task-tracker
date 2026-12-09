import { useState } from "react";
import FormCard from "../../components/FormCard";
import DynamicField from "../../components/DynamicField";
import { updateTaskTransition } from "../../api/tasks";
import { formLabel } from "../../helpers/formLabel";

export default function TransitionForm({ task, layout, onCancel, onSaved }) {
  const fields = layout.fields || [];
  const [form, setForm] = useState(() => {
    const init = {};
    fields.forEach((f) => {
      init[f.name] = f.type === "checkbox" || f.type === "button" ? false : f.type === "tasks" ? [] : "";
    });
    return init;
  });

  const submit = async () => {
    const data = {};
    for (const f of fields) {
      const v = form[f.name];
      if (Array.isArray(v)) { if (v.length) data[f.name] = v; continue; }
      if (v !== undefined && v !== "") data[f.name] = f.type === "number" ? Number(v) : v;
    }
    await updateTaskTransition({ taskId: task.id, layoutId: layout.id, data });
    onSaved(`Task ${task.id} moved to ${layout.end_state_name}`);
  };

  return (
    <FormCard
      title={`${layout.title} · #${task.id} ${task.title}`}
      submitLabel={formLabel(layout)}
      onSubmit={submit}
      onCancel={onCancel}
    >
      <div className="space-y-4 md:col-span-2">
        <p className="text-sm text-muted-foreground">
          This moves the task to <b>{layout.end_state_name}</b>.
          {layout.end_state_name === "Finish" && " The task will be locked."}
        </p>
        {fields.map((f) => (
          <DynamicField
            key={f.name}
            field={f}
            value={form[f.name]}
            onChange={(v) => setForm({ ...form, [f.name]: v })}
          />
        ))}
      </div>
    </FormCard>
  );
}