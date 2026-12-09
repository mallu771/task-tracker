import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ListFormPanel from "../../../components/ListFormPanel";
import MemberForm from "../forms/MemberForm";
import { selectMembers } from "../../../api/projects";

export default function MemberTab({ projectId, isAdmin }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try { setRows(await selectMembers(projectId)); setError(""); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [projectId]);
  useEffect(() => { load(); }, [load]);

  const columns = ({ edit }) => [
    { key: "name", header: "Member", className: "font-medium", render: (m) => `${m.first_name} ${m.last_name}` },
    { key: "email", header: "Email" },
    { key: "role_name", header: "Role", render: (m) => <Badge variant="secondary">{m.role_name}</Badge> },
    ...(isAdmin
      ? [{
          key: "action", header: "Action", className: "text-right",
          render: (m) => <Button variant="outline" size="sm" onClick={() => edit(m)}>Edit</Button>,
        }]
      : []),
  ];

  return (
    <ListFormPanel
      createLabel="Add member"
      canCreate={isAdmin}
      columns={columns}
      rows={rows}
      loading={loading}
      error={error}
      onSaved={load}
      emptyText="No members yet."
      renderForm={(p) => <MemberForm {...p} projectId={projectId} members={rows} />}
    />
  );
}