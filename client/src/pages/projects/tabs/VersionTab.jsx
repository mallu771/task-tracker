import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import ListFormPanel from "../../../components/ListFormPanel";
import VersionForm from "../forms/VersionForm";
import { selectVersions } from "../../../api/projects";

export default function VersionTab({ projectId, isAdmin }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try { setRows(await selectVersions(projectId)); setError(""); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [projectId]);
  useEffect(() => { load(); }, [load]);

  const columns = ({ edit }) => [
    { key: "id", header: "Version ID" },
    { key: "name", header: "Version name", className: "font-medium" },
    { key: "version_no", header: "Version no" },
    ...(isAdmin
      ? [{
          key: "action", header: "Action", className: "text-right",
          render: (v) => <Button variant="outline" size="sm" onClick={() => edit(v)}>Edit</Button>,
        }]
      : []),
  ];

  return (
    <ListFormPanel
      createLabel="Create version"
      canCreate={isAdmin}
      columns={columns}
      rows={rows}
      loading={loading}
      error={error}
      onSaved={load}
      emptyText="No versions yet."
      renderForm={(p) => <VersionForm {...p} projectId={projectId} />}
    />
  );
}