import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ListFormPanel from "../../components/ListFormPanel";
import TaskForm from "./TaskForm";
import TransitionForm from "./TransitionForm";
import { formLabel } from "../../helpers/formLabel";
import { selectTasks, selectMyTasks, selectLayoutsForTemplates } from "../../api/tasks";
import { Badge } from "@/components/ui/badge";
import { timeLeft } from "../../helpers/timeLeft";
const PAGE = 10;

export default function Tasks({ mine = false }) {
  const nav = useNavigate();
  const [data, setData] = useState({ items: [], total: 0 });
  const [layouts, setLayouts] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const filter = search ? { search } : {};
      const res = await (mine ? selectMyTasks : selectTasks)({ filter, limit: PAGE, offset: page * PAGE });
      const templateIds = [...new Set(res.items.map((t) => t.template_id).filter(Boolean))];
      setLayouts(await selectLayoutsForTemplates(templateIds));
      setData(res);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [mine, search, page]);

  useEffect(() => { load(); }, [load]);

  // next forms of a task = forms that start at its current state
  const nextFor = (t) =>
    t.is_locked
      ? []
      : layouts.filter(
          (l) => Number(l.template_id) === Number(t.template_id) && Number(l.from_state_id) === Number(t.state_id),
        );
const columns = ({ edit }) => [
  { key: "id", header: "ID" },
  { key: "title", header: "Title", className: "font-medium" },
  { key: "assigned_name", header: "Assigned To", render: (t) => t.assigned_name || "—" },
  { key: "created_name", header: "Created By", render: (t) => t.created_name || "—" },
  { key: "owned_name", header: "Owned By", render: (t) => t.owned_name || "—" },
  {
    key: "time_left", header: "Time to complete",
    render: (t) => {
      const r = timeLeft(t);
      return (
        <span className={r.overdue ? "font-medium text-red-600 dark:text-red-400" : ""}>
          {r.text}
        </span>
      );
    },
  },
  {
    key: "action", header: "Action", className: "text-right",
    render: (t) => (
      <div className="flex flex-wrap justify-end gap-2">
        {nextFor(t).map((l) => (
          <Button key={l.id} size="sm" title={`${l.title} → ${l.end_state_name}`} onClick={() => edit(t, l)}>
            {formLabel(l)}
          </Button>
        ))}
        {t.is_locked && <Badge variant="secondary">Locked</Badge>}
        <Button size="sm" variant="outline" onClick={() => nav(`/tasks/${t.id}`)}>View</Button>
      </div>
    ),
  },
];
  const toolbar = (
    <form
      className="flex items-center gap-2"
      onSubmit={(e) => { e.preventDefault(); setPage(0); setSearch(searchInput.trim()); }}
    >
      <Input className="w-64" placeholder="Search title…" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
      <Button type="submit" variant="outline">Search</Button>
      {search && (
        <Button type="button" variant="ghost" onClick={() => { setSearchInput(""); setSearch(""); setPage(0); }}>
          Clear
        </Button>
      )}
    </form>
  );

  const pages = Math.max(1, Math.ceil(data.total / PAGE));
  const noForms = !loading && data.items.length > 0 && layouts.length === 0;
  const footer = (
    <div className="space-y-3">
      {noForms && (
        <p className="rounded-md bg-amber-100 px-3 py-2 text-center text-sm text-amber-900">
          No transition forms were found for these tasks' templates. Check Templates → Layout form.
        </p>
      )}
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{data.total} tasks · page {page + 1} of {pages}</span>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button>
          <Button variant="outline" size="sm" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <h2 className="text-center text-2xl font-semibold">{mine ? "Personal Tasks" : "All Tasks"}</h2>
      <ListFormPanel
        createLabel="New"
        columns={columns}
        rows={data.items}
        loading={loading}
        error={error}
        toolbar={toolbar}
        footer={footer}
        onSaved={load}
        emptyText="No tasks found."
       renderForm={({ item, extra, onCancel, onSaved }) => {
  if (!item) return <TaskForm onCancel={onCancel} onSaved={onSaved} />;
  if (!extra) return <p className="text-center text-sm text-red-800">No form was selected. Go back and try again.</p>;
  return <TransitionForm task={item} layout={extra} onCancel={onCancel} onSaved={onSaved} />;
}}
      />
    </div>
  );
}