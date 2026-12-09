import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import FormCard, { Field, selectCls } from "../../components/FormCard";
import { insertTask } from "../../api/tasks";
import { selectProjects } from "../../api/projects";
import { selectTemplates, selectTemplateStates, selectTemplateLayouts } from "../../api/templates";
import { selectUsers } from "../../api/users";
import { getUser } from "../../lib/auth";
import { formLabel } from "../../helpers/formLabel";

const fullName = (u) => `${u.first_name} ${u.last_name}`;

export default function TaskForm({ onCancel, onSaved }) {
  const me = getUser();
  const isAdmin = !!me?.is_admin;
  const meId = me?.id ? String(me.id) : "";

  const [projects, setProjects] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [users, setUsers] = useState([]);
  const [next, setNext] = useState({ label: "", missing: false });
  const [loadError, setLoadError] = useState("");
  const [f, setF] = useState({
    projectId: "", templateId: "", title: "", description: "", ownedBy: meId, createdBy: meId,
  });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    Promise.all([selectProjects(), selectTemplates(), selectUsers()])
      .then(([p, t, u]) => {
        const activeProjects = p.filter((x) => x.is_active);
        setProjects(activeProjects);
        setTemplates(t);
        setUsers(u.filter((x) => x.is_active));
        setF((prev) => ({
          ...prev,
          projectId: activeProjects.length === 1 ? String(activeProjects[0].id) : prev.projectId,
          templateId: t.length === 1 ? String(t[0].id) : prev.templateId,
        }));
      })
      .catch((e) => setLoadError(e.message));
  }, []);

  // the submit button is named after the next form of a new task (New → Assigned)
  useEffect(() => {
    if (!f.templateId) { setNext({ label: "", missing: false }); return; }
    const id = Number(f.templateId);
    Promise.all([selectTemplateStates(id), selectTemplateLayouts(id)])
      .then(([states, layouts]) => {
        const initial = states.find((s) => s.is_initial);
        const first = initial && layouts.find((l) => Number(l.from_state_id) === Number(initial.id));
        setNext({ label: first ? formLabel(first) : initial?.name ?? "", missing: !first });
      })
      .catch(() => setNext({ label: "", missing: false }));
  }, [f.templateId]);

  const submit = async () => {
    await insertTask({
      projectId: Number(f.projectId),
      templateId: Number(f.templateId),
      title: f.title.trim(),
      description: f.description.trim() || undefined,
      ownedBy: f.ownedBy ? Number(f.ownedBy) : undefined,
      createdBy: f.createdBy ? Number(f.createdBy) : undefined,
    });
    onSaved("Task created");
  };

  return (
    <FormCard title="New task" submitLabel={next.label || "Create"} onSubmit={submit} onCancel={onCancel}>
      {loadError && <p className="text-sm text-red-800 md:col-span-2">{loadError}</p>}
      {f.templateId && next.missing && (
        <p className="rounded-md bg-amber-100 px-3 py-2 text-sm text-amber-900 md:col-span-2">
          No form starts from this template's initial state yet. Add one in Templates → Layout form.
        </p>
      )}

      <Field label="Project">
        <select className={selectCls} value={f.projectId} onChange={set("projectId")} required>
          <option value="">Select project</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </Field>
      <Field label="Template">
        <select className={selectCls} value={f.templateId} onChange={set("templateId")} required>
          <option value="">Select template</option>
          {templates.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
        </select>
      </Field>

      <Field label="Title" className="md:col-span-2">
        <Input value={f.title} onChange={set("title")} required autoFocus />
      </Field>
      <Field label="Description" className="md:col-span-2">
        <textarea className={selectCls} rows={3} value={f.description} onChange={set("description")} />
      </Field>

      <Field label="Owned by">
        <select className={selectCls} value={f.ownedBy} onChange={set("ownedBy")} required>
          <option value="">Select user</option>
          {users.map((u) => <option key={u.id} value={u.id}>{fullName(u)}</option>)}
        </select>
      </Field>
      <Field label="Created by" hint={isAdmin ? undefined : "Only admins can create a task for someone else."}>
        <select className={selectCls} value={f.createdBy} onChange={set("createdBy")} disabled={!isAdmin} required>
          <option value="">Select user</option>
          {users.map((u) => <option key={u.id} value={u.id}>{fullName(u)}</option>)}
        </select>
      </Field>
    </FormCard>
  );
}