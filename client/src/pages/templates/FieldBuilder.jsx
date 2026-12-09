import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import DynamicField, { FIELD_TYPES } from "../../components/DynamicField";
import { selectCls } from "../../components/FormCard";
import { slugLower } from "../../helpers/slug";

const uid = () => Math.random().toString(36).slice(2, 10);
const parseOptions = (s) => String(s || "").split(",").map((x) => x.trim()).filter(Boolean);

const NAME_HINT = {
  input: "e.g. Reason",
  textarea: "e.g. Description",
  checkbox: "e.g. I confirm",
  radio: "e.g. Priority",
  select: "e.g. Severity",
  button: "e.g. Confirm",
   date: "e.g. Task complete date",
  tasks: "e.g. Tasks",
};

export const newField = () => ({
  uid: uid(), type: "input", label: "", name: "", options: "", required: false, keyTouched: false,
});

// saved layout fields -> builder rows
export function toBuilder(fields = []) {
  return (fields || []).map((f) => ({
    uid: uid(),
    type: FIELD_TYPES.some((t) => t.value === f.type) ? f.type : "input",
    label: f.label || f.name || "",
    name: f.name || "",
    options: Array.isArray(f.options) ? f.options.join(", ") : "",
    required: !!f.required,
    keyTouched: true,
  }));
}

// builder rows -> what is saved in template_layouts.fields
export function toServer(items) {
  return items.map((f) => {
    const out = { name: f.name.trim(), label: f.label.trim(), type: f.type, required: f.required };
    if (f.type === "radio" || f.type === "select") out.options = parseOptions(f.options);
    return out;
  });
}

// returns an error message, or "" when everything is fine
export function validateFields(items) {
  const seen = new Set();
  for (let i = 0; i < items.length; i++) {
    const f = items[i];
    const n = i + 1;
    const key = f.name.trim();
    if (!f.label.trim()) return `Field ${n}: name is required`;
    if (!key) return `Field ${n}: key is required`;
    if (!/^[a-z][a-z0-9_]*$/.test(key)) return `Field ${n}: key must use lowercase letters, numbers and _ and start with a letter`;
    if (seen.has(key)) return `Field ${n}: key "${key}" is used more than once`;
    seen.add(key);
        if (f.type === "tasks" && key !== "child_tasks") return `Field ${n}: a Task list field must use the key child_tasks`;
    if ((f.type === "radio" || f.type === "select") && parseOptions(f.options).length < 2)
      return `Field ${n}: add at least 2 options, separated by commas`;
  }
  return "";
}

export default function FieldBuilder({ items, onChange }) {
  const update = (id, patch) => onChange(items.map((f) => (f.uid === id ? { ...f, ...patch } : f)));
  const remove = (id) => onChange(items.filter((f) => f.uid !== id));

  const setLabel = (f, label) =>
    update(f.uid, { label, ...(f.keyTouched ? {} : { name: slugLower(label) }) });
  // a Task list field must use the key child_tasks, because the server reads that key
  const changeType = (f, type) =>
    update(f.uid, type === "tasks" ? { type, label: f.label || "Tasks", name: "child_tasks", keyTouched: true } : { type });
  return (
    <div className="space-y-3 md:col-span-2">
      <div className="flex items-center justify-between">
        <Label>Form fields</Label>
                <p className="text-xs text-muted-foreground">
          Keys assigned_to, task_complete_date, complexity, artifact and finish_description are saved in those task columns. Other keys are saved in the task's extra data.
        </p>
        <Button type="button" variant="outline" size="sm" onClick={() => onChange([...items, newField()])}>
          Add field
        </Button>
      </div>

      {items.length === 0 && (
        <p className="rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground">
          No fields yet. Click "Add field" to add one. You can add as many as you need.
        </p>
      )}

      {items.map((f, i) => (
        <div key={f.uid} className="space-y-3 rounded-md border p-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Field {i + 1}</span>
            <Button type="button" variant="outline" size="sm" onClick={() => remove(f.uid)}>Remove</Button>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="space-y-1">
              <Label className="text-xs">Type</Label>
              <select className={selectCls} value={f.type} onChange={(e) => update(f.uid, { type: e.target.value })}>
                {FIELD_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Name</Label>
              <Input value={f.label} onChange={(e) => setLabel(f, e.target.value)} placeholder={NAME_HINT[f.type]} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Key</Label>
              <Input value={f.name} onChange={(e) => changeType(f, e.target.value)} placeholder="auto from name" />
            </div>
          </div>

          {(f.type === "radio" || f.type === "select") && (
            <div className="space-y-1">
              <Label className="text-xs">Options (separated by commas)</Label>
              <Input value={f.options} onChange={(e) => changeType(f, e.target.value)} placeholder="Low, Medium, High" />
            </div>
          )}

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={f.required} onChange={(e) => update(f.uid, { required: e.target.checked })} />
            Required
          </label>

          <div className="rounded-md bg-muted/40 p-3">
            <div className="mb-2 text-xs text-muted-foreground">Preview</div>
            <div className="pointer-events-none">
              <DynamicField
                preview
                field={{ type: f.type, label: f.label || "Untitled", name: f.name, required: f.required, options: parseOptions(f.options) }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}