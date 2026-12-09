import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import ListFormPanel from "../../../components/ListFormPanel";
import RoleForm from "../forms/RoleForm";
import { selectRoles } from "../../../api/users";

export default function RoleTab({ isAdmin }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try { setRows(await selectRoles()); setError(""); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const columns = ({ edit }) => [
    { key: "id", header: "Role ID" },
    { key: "name", header: "Role name", className: "font-medium" },
    ...(isAdmin
      ? [{
          key: "action", header: "Action", className: "text-right",
          render: (r) => <Button variant="outline" size="sm" onClick={() => edit(r)}>Edit</Button>,
        }]
      : []),
  ];

  return (
    <div className="space-y-3">
      <p className="text-center text-sm text-muted-foreground">Roles are shared by all projects.</p>
      <ListFormPanel
        createLabel="Create role"
        canCreate={isAdmin}
        columns={columns}
        rows={rows}
        loading={loading}
        error={error}
        onSaved={load}
        emptyText="No roles found."
        renderForm={(p) => <RoleForm {...p} />}
      />
    </div>
  );
}