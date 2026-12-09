import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import DataTable from "../../components/DataTable";
import UserForm from "./UserForm";
import { selectUsers } from "../../api/users";
import { getUser } from "../../lib/auth";

export default function Users() {
  const me = getUser();
  const [rows, setRows] = useState([]);
  const [view, setView] = useState({ type: "list" }); // list | create | edit
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRows(await selectUsers());
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const goList = () => setView({ type: "list" });

  const saved = async (message) => {
    goList();
    await load();
    alert(message);   // "User created" or "User updated"
  };

  const columns = [
    { key: "name", header: "Name", className: "font-medium", render: (u) => `${u.first_name} ${u.last_name}` },
    { key: "email", header: "Email" },
    {
      key: "role",
      header: "Role",
      render: (u) => <Badge variant={u.is_admin ? "default" : "secondary"}>{u.is_admin ? "Admin" : "Member"}</Badge>,
    },
    {
      key: "status",
      header: "Status",
      render: (u) => <Badge variant={u.is_active ? "default" : "outline"}>{u.is_active ? "Active" : "Inactive"}</Badge>,
    },
    {
      key: "action",
      header: "Action",
      className: "text-right",
      render: (u) => (
        <Button variant="outline" size="sm" onClick={() => setView({ type: "edit", user: u })}>
          Edit
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-center text-2xl font-semibold">Users</h2>

      {view.type === "list" ? (
        <>
          <div className="flex justify-start">
            <Button onClick={() => setView({ type: "create" })}>Create user</Button>
          </div>

          {error && (
            <p className="mx-auto max-w-2xl rounded-md bg-red-100 px-3 py-2 text-center text-sm text-red-800">{error}</p>
          )}

          <DataTable columns={columns} rows={rows} loading={loading} emptyText="No users found." />
        </>
      ) : (
        <UserForm
          key={view.type === "edit" ? view.user.id : "create"}
          user={view.type === "edit" ? view.user : null}
          isSelf={view.type === "edit" && view.user.id === me?.id}
          onCancel={goList}
          onSaved={saved}
        />
      )}
    </div>
  );
}