import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ViewTab from "./tabs/ViewTab";
import EditTab from "./tabs/EditTab";
import RoleTab from "./tabs/RoleTab";
import MemberTab from "./tabs/MemberTab";
import VersionTab from "./tabs/VersionTab";
import { selectProject } from "../../api/projects";
import { getUser } from "../../lib/auth";

const TABS = [
  { id: "view", label: "View" },
  { id: "edit", label: "Edit", adminOnly: true },
  { id: "role", label: "Role" },
  { id: "member", label: "Member" },
  { id: "version", label: "Version" },
];

export default function ProjectDetail() {
  const id = Number(useParams().id);
  const isAdmin = !!getUser()?.is_admin;
  const [project, setProject] = useState(null);
  const [tab, setTab] = useState("view");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const p = await selectProject(id);
      if (p) { setProject(p); setError(""); } else setError("Project not found");
    } catch (e) {
      setError(e.message);
    }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  if (!project) {
    return (
      <div className="space-y-3">
        {error ? <p className="text-sm text-destructive">{error}</p> : <p className="text-muted-foreground">Loading…</p>}
        <Link className="text-sm underline" to="/projects">← Projects</Link>
      </div>
    );
  }

  const afterEdit = async (message) => {
    await load();
    setTab("view");
    alert(message);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <Link className="text-sm underline" to="/projects">← Projects</Link>
        <div className="flex items-center justify-center gap-3">
          <h2 className="text-2xl font-semibold">{project.name}</h2>
          <Badge variant="secondary">{project.project_key}</Badge>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-2 border-b pb-3">
        {TABS.filter((t) => !t.adminOnly || isAdmin).map((t) => (
          <Button key={t.id} size="sm" variant={tab === t.id ? "default" : "outline"} onClick={() => setTab(t.id)}>
            {t.label}
          </Button>
        ))}
      </div>

      {tab === "view" && <ViewTab project={project} />}
      {tab === "edit" && isAdmin && <EditTab project={project} onCancel={() => setTab("view")} onSaved={afterEdit} />}
      {tab === "role" && <RoleTab isAdmin={isAdmin} />}
      {tab === "member" && <MemberTab projectId={id} isAdmin={isAdmin} />}
      {tab === "version" && <VersionTab projectId={id} isAdmin={isAdmin} />}
    </div>
  );
}