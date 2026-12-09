import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import TaskListField from "./TaskListField";
import { selectUsers } from "../api/users";

export const FIELD_TYPES = [
  { value: "input", label: "Input" },
  { value: "textarea", label: "Textarea" },
  { value: "checkbox", label: "Checkbox" },
  { value: "radio", label: "Radio button" },
  { value: "select", label: "Select (dropdown)" },
  { value: "user", label: "User select" },
  { value: "date", label: "Date" },
  { value: "tasks", label: "Task list (Add Task)" },
  { value: "button", label: "Button" },
];

const controlCls =
  "w-full rounded-md border bg-background px-3 py-2 text-sm disabled:opacity-60";

function useUsers(enabled) {
  const [users, setUsers] = useState([]);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    selectUsers()
      .then((u) => alive && setUsers(u.filter((x) => x.is_active)))
      .catch(() => {});
    return () => { alive = false; };
  }, [enabled]);
  return users;
}

/**
 * field: { type, label, name, required, options: [] }
 * preview: true shows a non-interactive sample (used inside the template builder)
 */
export default function DynamicField({ field, value, onChange, preview = false }) {
  const gid = useId();
  const users = useUsers(field.type === "user" && !preview);
  const label = field.label || field.name || "Untitled";
  const star = field.required ? " *" : "";
  const options = Array.isArray(field.options) ? field.options : [];
  const req = !preview && !!field.required;
  const val = value ?? "";
  const change = preview ? () => {} : (v) => onChange?.(v);

  let control;
  switch (field.type) {
    case "textarea":
      control = (
        <>
          <Label>{label}{star}</Label>
          <textarea className={controlCls} rows={3} value={val} onChange={(e) => change(e.target.value)} required={req} />
        </>
      );
      break;

    case "checkbox":
      control = (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!value} onChange={(e) => change(e.target.checked)} required={req} />
          {label}{star}
        </label>
      );
      break;

    case "radio":
      control = (
        <>
          <Label>{label}{star}</Label>
          <div className="space-y-1">
            {options.length === 0 && <p className="text-xs text-muted-foreground">Add options to see the radio buttons.</p>}
            {options.map((o, i) => (
              <label key={o} className="flex items-center gap-2 text-sm">
                <input type="radio" name={gid} value={o} checked={value === o} onChange={() => change(o)} required={req && i === 0} />
                {o}
              </label>
            ))}
          </div>
        </>
      );
      break;

    case "select":
      control = (
        <>
          <Label>{label}{star}</Label>
          <select className={controlCls} value={val} onChange={(e) => change(e.target.value)} required={req}>
            <option value="">Select</option>
            {options.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </>
      );
      break;

    case "user":
      control = (
        <>
          <Label>{label}{star}</Label>
          <select className={controlCls} value={val} onChange={(e) => change(e.target.value)} required={req}>
            <option value="">Select user</option>
            {users.map((u) => <option key={u.id} value={u.id}>{u.first_name} {u.last_name}</option>)}
          </select>
        </>
      );
      break;

    case "tasks":
      control = (
        <TaskListField label={label} required={field.required} value={value} onChange={change} preview={preview} />
      );
      break;

    case "button":
      // a toggle button: pressed = true, not pressed = false
      control = (
        <Button type="button" variant={value ? "default" : "outline"} onClick={() => change(!value)}>
          {label}{star}
        </Button>
      );
      break;

    default: // "input", "date" (and older "text" / "number")
      control = (
        <>
          <Label>{label}{star}</Label>
          <Input
            type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
            value={val}
            onChange={(e) => change(e.target.value)}
            required={req}
          />
        </>
      );
  }

  return <div className="space-y-1">{control}</div>;
}