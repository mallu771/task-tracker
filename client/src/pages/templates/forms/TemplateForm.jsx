import { useState } from "react";
import { Input } from "@/components/ui/input";
import FormCard, { Field } from "../../../components/FormCard";
import { insertTemplate, updateTemplate } from "../../../api/templates";
import { slugUpper } from "../../../helpers/slug";

// item is null when creating. onSaved(row, message)
export default function TemplateForm({ item, onCancel, onSaved }) {
  const editing = !!item;
  const [f, setF] = useState({
    title: item?.title ?? "",
    templateKey: item?.template_key ?? "",
    description: item?.description ?? "",
    keyTouched: editing,
  });

  const setTitle = (e) => {
    const title = e.target.value;
    setF({ ...f, title, ...(f.keyTouched ? {} : { templateKey: slugUpper(title, 20) }) });
  };

  const submit = async () => {
    const title = f.title.trim();
    const description = f.description.trim();
    if (editing) {
      await updateTemplate({ id: item.id, title, description });
      onSaved({ ...item, title, description }, "Template updated");
    } else {
      const row = await insertTemplate({ title, description, templateKey: f.templateKey.trim() });
      onSaved(row, "Template created");
    }
  };

  return (
    <FormCard
      title={editing ? "Edit template" : "Add template"}
      submitLabel={editing ? "Save changes" : "Create template"}
      onSubmit={submit}
      onCancel={onCancel}
    >
      <Field label="Name"><Input value={f.title} onChange={setTitle} required autoFocus /></Field>
      <Field label="Key" hint={editing ? "The key can't be changed." : "Short code, for example BUG."}>
        <Input
          value={f.templateKey}
          onChange={(e) => setF({ ...f, templateKey: e.target.value, keyTouched: true })}
          required
          disabled={editing}
          maxLength={20}
        />
      </Field>
      <Field label="Description" className="md:col-span-2">
        <Input value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
      </Field>
    </FormCard>
  );
}