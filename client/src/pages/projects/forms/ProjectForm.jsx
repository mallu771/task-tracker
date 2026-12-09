import { useState } from "react";
import { Input } from "@/components/ui/input";
import FormCard, { Field, selectCls } from "../../../components/FormCard";
import { insertProject, updateProject } from "../../../api/projects";

export default function ProjectForm({ item, onCancel, onSaved }) {
  const editing = !!item;
  const [f, setF] = useState({
    name: item?.name ?? "",
    projectKey: item?.project_key ?? "",
    description: item?.description ?? "",
    gitUsername: item?.git_username ?? "",
    gitProject: item?.git_project ?? "",
    status: item?.is_active === false ? "inactive" : "active",
  });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async () => {
    if (editing) {
      await updateProject({
        id: item.id,
        name: f.name.trim(),
        description: f.description.trim(),
        gitUsername: f.gitUsername.trim(),
        gitProject: f.gitProject.trim(),
        isActive: f.status === "active",
      });
      onSaved("Project updated");
    } else {
      await insertProject({
        name: f.name.trim(),
        projectKey: f.projectKey.trim(),
        description: f.description.trim(),
        gitUsername: f.gitUsername.trim(),
        gitProject: f.gitProject.trim(),
      });
      onSaved("Project created");
    }
  };

  return (
    <FormCard
      title={editing ? "Edit project" : "Create project"}
      submitLabel={editing ? "Save changes" : "Create project"}
      onSubmit={submit}
      onCancel={onCancel}
    >
      <Field label="Name"><Input value={f.name} onChange={set("name")} required autoFocus /></Field>
      <Field label="Key" hint={editing ? "The key can't be changed." : "Short code, for example ERP."}>
        <Input value={f.projectKey} onChange={set("projectKey")} required disabled={editing} placeholder="ERP" />
      </Field>
      <Field label="Description" className="md:col-span-2">
        <Input value={f.description} onChange={set("description")} />
      </Field>
      <Field label="Git username / org"><Input value={f.gitUsername} onChange={set("gitUsername")} /></Field>
      <Field label="Git repository name"><Input value={f.gitProject} onChange={set("gitProject")} /></Field>
      {editing && (
        <Field label="Status">
          <select className={selectCls} value={f.status} onChange={set("status")}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </Field>
      )}
    </FormCard>
  );
}