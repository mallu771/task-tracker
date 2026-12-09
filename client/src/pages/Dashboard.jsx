import { useEffect, useState } from "react";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { selectDashboard } from "../api/dashboard";
import { selectProjects } from "../api/projects";

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [stats, setStats] = useState({ by_state: [], per_user: [] });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    selectProjects().then(setProjects).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError("");
    selectDashboard(projectId ? Number(projectId) : undefined)
      .then(setStats)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [projectId]);

  const totalTasks = stats.by_state.reduce((sum, s) => sum + s.total, 0);

  const pieOptions = {
    chart: { type: "pie", height: 340 },
    title: { text: undefined },
    credits: { enabled: false },
    tooltip: { pointFormat: "<b>{point.y}</b> tasks ({point.percentage:.1f}%)" },
    plotOptions: { pie: { dataLabels: { enabled: true, format: "{point.name}: {point.y}" } } },
    series: [{ name: "Tasks", data: stats.by_state.map((s) => ({ name: s.state, y: s.total })) }],
  };

  const barOptions = {
    chart: { type: "column", height: 340 },
    title: { text: undefined },
    credits: { enabled: false },
    legend: { enabled: false },
    xAxis: { categories: stats.per_user.map((u) => u.name) },
    yAxis: { title: { text: "Tasks" }, allowDecimals: false },
    series: [{ name: "Tasks", data: stats.per_user.map((u) => u.total) }],
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <select
          className="rounded-md border bg-background px-3 py-2 text-sm"
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
        >
          <option value="">All projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      {error && <p className="rounded-md bg-red-100 px-3 py-2 text-sm text-red-800">{error}</p>}
      {loading && <p className="text-muted-foreground">Loading…</p>}

      {!loading && (
        <>
          <div className="flex flex-wrap gap-3">
            <Card className="min-w-32"><CardContent className="p-4">
              <div className="text-xs text-muted-foreground">Total tasks</div>
              <div className="text-2xl font-semibold">{totalTasks}</div>
            </CardContent></Card>
            {stats.by_state.map((s) => (
              <Card key={s.state} className="min-w-32"><CardContent className="p-4">
                <div className="text-xs text-muted-foreground">{s.state}</div>
                <div className="text-2xl font-semibold">{s.total}</div>
              </CardContent></Card>
            ))}
          </div>

          {totalTasks === 0 ? (
            <p className="text-muted-foreground">No tasks yet. Create one to see the charts.</p>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader><CardTitle className="text-base">Tasks by state</CardTitle></CardHeader>
                <CardContent><HighchartsReact highcharts={Highcharts} options={pieOptions} /></CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle className="text-base">Tasks per user</CardTitle></CardHeader>
                <CardContent><HighchartsReact highcharts={Highcharts} options={barOptions} /></CardContent>
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  );
}