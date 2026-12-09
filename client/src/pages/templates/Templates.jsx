import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ListFormPanel from "../../components/ListFormPanel";
import TemplateEditor from "./TemplateEditor";
import { selectTemplates } from "../../api/templates";
import { getUser } from "../../lib/auth";

export default function Templates() {
  const isAdmin = !!getUser()?.is_admin;
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try { setRows(await selectTemplates()); setError(""); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const columns = ({ edit }) => [
    { key: "title", header: "Name", className: "font-medium" },
    { key: "description", header: "Description" },
    { key: "template_key", header: "Key", render: (t) => <Badge variant="secondary">{t.template_key}</Badge> },
    {
      key: "action", header: "Action", className: "text-right",
      render: (t) => <Button variant="outline" size="sm" onClick={() => edit(t)}>{isAdmin ? "Edit" : "View"}</Button>,
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-center text-2xl font-semibold">Templates</h2>
      <ListFormPanel
        createLabel="Create template"
        canCreate={isAdmin}
        columns={columns}
        rows={rows}
        loading={loading}
        error={error}
        onSaved={load}
        emptyText="No templates found."
        renderForm={(p) => <TemplateEditor template={p.item} onBack={() => p.onSaved()} />}
      />
    </div>
  );
}