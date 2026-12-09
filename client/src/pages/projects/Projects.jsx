import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ListFormPanel from "../../components/ListFormPanel";
import ProjectForm from "./forms/ProjectForm";
import { selectProjects } from "../../api/projects";
import { getUser } from "../../lib/auth";

const repoUrl = (p) =>
  p.git_username && p.git_project ? `https://github.com/${p.git_username}/${p.git_project}` : null;

export default function Projects() {
  const nav = useNavigate();
  const isAdmin = !!getUser()?.is_admin;
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try { setRows(await selectProjects()); setError(""); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const columns = ({ edit }) => [
    { key: "name", header: "Name", className: "font-medium" },
    { key: "project_key", header: "Key" },
    { key: "description", header: "Description" },
    {
      key: "git", header: "Git repository",
      render: (p) => repoUrl(p)
        ? <a className="underline" href={repoUrl(p)} target="_blank" rel="noreferrer">{repoUrl(p).replace("https://github.com/", "")}</a>
        : "—",
    },
    {
      key: "status", header: "Status",
      render: (p) => <Badge variant={p.is_active ? "default" : "outline"}>{p.is_active ? "Active" : "Inactive"}</Badge>,
    },
    {
      key: "action", header: "Action", className: "text-right",
      render: (p) => <Button variant="outline" size="sm" onClick={() => edit(p)}>{isAdmin ? "Edit" : "View"}</Button>,
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-center text-2xl font-semibold">Projects</h2>
      <ListFormPanel
        createLabel="Create project"
        canCreate={isAdmin}
        columns={columns}
        rows={rows}
        loading={loading}
        error={error}
        onSaved={load}
        onRowEdit={(p) => nav(`/projects/${p.id}`)}
        emptyText="No projects found."
        renderForm={(p) => <ProjectForm {...p} />}
      />
    </div>
  );
}