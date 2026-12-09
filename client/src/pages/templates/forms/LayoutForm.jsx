import { useState } from "react";
import { Input } from "@/components/ui/input";
import FormCard, { Field, selectCls } from "../../../components/FormCard";
import FieldBuilder, { toBuilder, toServer, validateFields } from "../FieldBuilder";
import { insertTemplateLayout, updateTemplateLayout } from "../../../api/templates";
import { slugUpper } from "../../../helpers/slug";

export default function LayoutForm({ item, templateId, states, onCancel, onSaved }) {
  const editing = !!item;
  const [f, setF] = useState({
    title: item?.title ?? "",
    layoutKey: item?.layout_key ?? "",
    fromStateId: item?.from_state_id ? String(item.from_state_id) : "",
    endStateId: item?.end_state_id ? String(item.end_state_id) : "",
    keyTouched: editing,
  });
  const [fields, setFields] = useState(() => toBuilder(item?.fields));

  const setTitle = (e) => {
    const title = e.target.value;
    setF({ ...f, title, ...(f.keyTouched ? {} : { layoutKey: slugUpper(title) }) });
  };

  const submit = async () => {
    if (!f.fromStateId || !f.endStateId) throw new Error("Select the From state and the End state");
    const problem = validateFields(fields);
    if (problem) throw new Error(problem);

    const payload = {
      title: f.title.trim(),
      fromStateId: Number(f.fromStateId),
      endStateId: Number(f.endStateId),
      fields: toServer(fields),
    };
    if (editing) {
      await updateTemplateLayout({ id: item.id, ...payload });
      onSaved("Layout updated");
    } else {
      await insertTemplateLayout({ templateId, layoutKey: f.layoutKey.trim(), ...payload });
      onSaved("Layout created");
    }
  };

  return (
    <FormCard
      title={editing ? "Edit layout form" : "Create layout form"}
      submitLabel={editing ? "Save changes" : "Create layout"}
      onSubmit={submit}
      onCancel={onCancel}
    >
      <Field label="Title" hint="Shown on the task page as the transition button.">
        <Input value={f.title} onChange={setTitle} required autoFocus placeholder="Put on hold" />
      </Field>
      <Field label="Key" hint={editing ? "The key can't be changed." : undefined}>
        <Input
          value={f.layoutKey}
          onChange={(e) => setF({ ...f, layoutKey: e.target.value, keyTouched: true })}
          required
          disabled={editing}
          maxLength={30}
        />
      </Field>

      <Field label="From state">
        <select className={selectCls} value={f.fromStateId} onChange={(e) => setF({ ...f, fromStateId: e.target.value })} required>
          <option value="">Select state</option>
          {states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </Field>
      <Field label="End state">
        <select className={selectCls} value={f.endStateId} onChange={(e) => setF({ ...f, endStateId: e.target.value })} required>
          <option value="">Select state</option>
          {states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </Field>

      <FieldBuilder items={fields} onChange={setFields} />
    </FormCard>
  );
}