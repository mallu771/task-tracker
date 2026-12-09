import { useState } from "react";
import { Input } from "@/components/ui/input";
import FormCard, { Field } from "../../../components/FormCard";
import { insertVersion, updateVersion } from "../../../api/projects";

export default function VersionForm({ item, projectId, onCancel, onSaved }) {
  const editing = !!item;
  const [f, setF] = useState({ name: item?.name ?? "", versionNo: item?.version_no ?? "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async () => {
    const payload = { name: f.name.trim(), versionNo: f.versionNo.trim() };
    if (editing) {
      await updateVersion({ id: item.id, ...payload });
      onSaved("Version updated");
    } else {
      await insertVersion({ projectId, ...payload });
      onSaved("Version created");
    }
  };

  return (
    <FormCard
      title={editing ? "Edit version" : "Create version"}
      submitLabel={editing ? "Save changes" : "Create version"}
      onSubmit={submit}
      onCancel={onCancel}
    >
      <Field label="Version name"><Input value={f.name} onChange={set("name")} required autoFocus placeholder="Release 1" /></Field>
      <Field label="Version no"><Input value={f.versionNo} onChange={set("versionNo")} required placeholder="1.0.0" /></Field>
    </FormCard>
  );
}