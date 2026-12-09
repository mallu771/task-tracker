import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { selectCls } from "../../../components/FormCard";
import GitInfo from "./GitInfo";
import { selectUsers } from "../../../api/users";
import { updateTask } from "../../../api/tasks";
import { getUser } from "../../../lib/auth";

function PersonRow({ label, name, current, users, canEdit, onSave }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const open = () => { setVal(current ? String(current) : ""); setError(""); setEditing(true); };

  const save = async () => {
    if (!val) { setError("Select a user"); return; }
    setSaving(true);
    setError("");
    try {
      await onSave(Number(val));
      setEditing(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-2 border-b pb-3 last:border-0 last:pb-0">
      <div className="text-xs text-muted-foreground">{label}</div>
      {editing ? (
        <div className="space-y-2">
          <select className={selectCls} value={val} onChange={(e) => setVal(e.target.value)}>
            <option value="">Select user</option>
            {users.map((u) => <option key={u.id} value={u.id}>{u.first_name} {u.last_name}</option>)}
          </select>
          <div className="flex gap-2">
            <Button size="sm" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
            <Button size="sm" variant="outline" onClick={() => setEditing(false)} disabled={saving}>Cancel</Button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm">{name || "Not set"}</span>
          {canEdit && <Button variant="outline" size="sm" onClick={open}>{name ? "Edit" : "Add"}</Button>}
        </div>
      )}
      {error && <p className="text-xs text-red-800">{error}</p>}
    </div>
  );
}

export default function PeoplePanel({ task, onChanged }) {
  const isAdmin = !!getUser()?.is_admin;
  const [users, setUsers] = useState([]);

  useEffect(() => {
    selectUsers().then((u) => setUsers(u.filter((x) => x.is_active))).catch(() => {});
  }, []);

  const save = (column) => async (id) => {
    await updateTask({ taskId: task.id, [column]: id, via: "People" });
    await onChanged();
  };
  const open = !task.is_locked;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="text-base">People</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <PersonRow label="Assigned to" name={task.assigned_name} current={task.assigned_to} users={users}
            canEdit={open} onSave={save("assignedTo")} />
          <PersonRow label="Owned by" name={task.owned_name} current={task.owned_by} users={users}
            canEdit={open} onSave={save("ownedBy")} />
          <PersonRow label="Created by" name={task.created_name} current={task.created_by} users={users}
            canEdit={open && isAdmin} onSave={save("createdBy")} />
        </CardContent>
      </Card>

      <GitInfo taskId={task.id} />
    </div>
  );
}