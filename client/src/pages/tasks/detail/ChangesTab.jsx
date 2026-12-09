import { useEffect, useState } from "react";
import DataTable from "../../../components/DataTable";
import { selectTaskChanges } from "../../../api/tasks";

export default function ChangesTab({ taskId, reloadKey }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    selectTaskChanges(taskId)
      .then((r) => { setRows(r); setError(""); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [taskId, reloadKey]);

  const columns = [
    { key: "changed_at", header: "When", render: (r) => new Date(r.changed_at).toLocaleString() },
    { key: "by", header: "By", render: (r) => `${r.first_name ?? ""} ${r.last_name ?? ""}`.trim() || "—" },
    { key: "field", header: "Field", className: "font-medium" },
    { key: "old_value", header: "Old value", render: (r) => r.old_value ?? "—" },
    { key: "new_value", header: "New value", render: (r) => r.new_value ?? "—" },
    { key: "via", header: "Via" },
  ];

  return (
    <div className="space-y-2">
      {error && <p className="text-sm text-red-800">{error}</p>}
      <DataTable columns={columns} rows={rows} loading={loading} emptyText="No changes recorded yet." />
    </div>
  );
}