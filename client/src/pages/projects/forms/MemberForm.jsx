import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import FormCard, { Field, selectCls } from "../../../components/FormCard";
import { insertMember, updateMember } from "../../../api/projects";
import { selectUsers, selectRoles } from "../../../api/users";

export default function MemberForm({ item, projectId, members, onCancel, onSaved }) {
  const editing = !!item;
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [userId, setUserId] = useState(item ? String(item.user_id) : "");
  const [roleId, setRoleId] = useState(item ? String(item.role_id) : "");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    Promise.all([selectUsers(), selectRoles()])
      .then(([u, r]) => { setUsers(u); setRoles(r); })
      .catch((e) => setLoadError(e.message));
  }, []);

  // users who aren't in this project yet
  const memberIds = members.map((m) => m.user_id);
  const available = users.filter((u) => u.is_active && !memberIds.includes(u.id));

  const submit = async () => {
    if (editing) {
      await updateMember({ id: item.id, roleId: Number(roleId) });
      onSaved("Member updated");
    } else {
      await insertMember({ projectId, userId: Number(userId), roleId: Number(roleId) });
      onSaved("Member added");
    }
  };

  return (
    <FormCard
      title={editing ? "Edit member" : "Add member"}
      submitLabel={editing ? "Save changes" : "Add member"}
      onSubmit={submit}
      onCancel={onCancel}
    >
      {loadError && <p className="text-sm text-red-800 md:col-span-2">{loadError}</p>}

      <Field label="User">
        {editing ? (
          <Input value={`${item.first_name} ${item.last_name} (${item.email})`} disabled />
        ) : (
          <select className={selectCls} value={userId} onChange={(e) => setUserId(e.target.value)} required>
            <option value="">Select user</option>
            {available.map((u) => (
              <option key={u.id} value={u.id}>{u.first_name} {u.last_name} ({u.email})</option>
            ))}
          </select>
        )}
      </Field>

      <Field label="Role">
        <select className={selectCls} value={roleId} onChange={(e) => setRoleId(e.target.value)} required>
          <option value="">Select role</option>
          {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </Field>
    </FormCard>
  );
}