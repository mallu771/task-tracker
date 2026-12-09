import { useState } from "react";
import { Input } from "@/components/ui/input";
import FormCard, { Field } from "../../../components/FormCard";
import { insertTemplateState, updateTemplateState } from "../../../api/templates";
import { slugUpper } from "../../../helpers/slug";

export default function StateForm({ item, templateId, states, onCancel, onSaved }) {
  const editing = !!item;
  const [f, setF] = useState({
    name: item?.name ?? "",
    stateKey: item?.state_key ?? "",
    isInitial: item?.is_initial ?? false,
    isFinal: item?.is_final ?? false,
    keyTouched: editing,
  });

  const setName = (e) => {
    const name = e.target.value;
    setF({ ...f, name, ...(f.keyTouched ? {} : { stateKey: slugUpper(name) }) });
  };

  const submit = async () => {
    if (f.isInitial && f.isFinal) throw new Error("A state can't be both initial and final");
    const otherInitial = states.find((s) => s.is_initial && s.id !== item?.id);
    if (f.isInitial && otherInitial) {
      throw new Error(`"${otherInitial.name}" is already the initial state. Remove its Initial flag first.`);
    }
    const payload = { name: f.name.trim(), isInitial: f.isInitial, isFinal: f.isFinal };
    if (editing) {
      await updateTemplateState({ id: item.id, ...payload });
      onSaved("State updated");
    } else {
      await insertTemplateState({ templateId, stateKey: f.stateKey.trim(), ...payload });
      onSaved("State created");
    }
  };

  return (
    <FormCard
      title={editing ? "Edit state" : "Add state"}
      submitLabel={editing ? "Save changes" : "Add state"}
      onSubmit={submit}
      onCancel={onCancel}
    >
      <Field label="State name"><Input value={f.name} onChange={setName} required autoFocus /></Field>
      <Field label="Key" hint={editing ? "The key can't be changed." : undefined}>
        <Input
          value={f.stateKey}
          onChange={(e) => setF({ ...f, stateKey: e.target.value, keyTouched: true })}
          required
          disabled={editing}
          maxLength={30}
        />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={f.isInitial} onChange={(e) => setF({ ...f, isInitial: e.target.checked })} />
        Initial state (new tasks start here)
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={f.isFinal} onChange={(e) => setF({ ...f, isFinal: e.target.checked })} />
        Final state (task is locked here)
      </label>
    </FormCard>
  );
}