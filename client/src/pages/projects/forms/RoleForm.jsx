import { useState } from "react";
import { Input } from "@/components/ui/input";
import FormCard, { Field } from "../../../components/FormCard";
import { insertRole, updateRole } from "../../../api/users";

export default function RoleForm({ item, onCancel, onSaved }) {
  const editing = !!item;
  const [f, setF] = useState({ name: item?.name ?? "", description: item?.description ?? "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async () => {
    const payload = { name: f.name.trim(), description: f.description.trim() };
    if (editing) {
      await updateRole({ id: item.id, ...payload });
      onSaved("Role updated");
    } else {
      await insertRole(payload);
      onSaved("Role created");
    }
  };

  return (
    <FormCard
      title={editing ? "Edit role" : "Create role"}
      submitLabel={editing ? "Save changes" : "Create role"}
      onSubmit={submit}
      onCancel={onCancel}
    >
      <Field label="Role name"><Input value={f.name} onChange={set("name")} required autoFocus /></Field>
      <Field label="Description"><Input value={f.description} onChange={set("description")} /></Field>
    </FormCard>
  );
}