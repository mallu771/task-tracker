import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { selectCls } from "../../../components/FormCard";
import { selectComments, insertComment } from "../../../api/tasks";

const fmt = (v) => (v ? new Date(v).toLocaleString() : "—");

export default function CommentsTab({ taskId, reloadKey }) {
  const [rows, setRows] = useState([]);
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try { setRows(await selectComments(taskId)); }
    catch (e) { setError(e.message); }
  }, [taskId]);
  useEffect(() => { load(); }, [load, reloadKey]);

  const add = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSaving(true);
    setError("");
    try {
      await insertComment({ taskId, body: body.trim() });
      setBody("");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3">
      {rows.length === 0 && <p className="text-sm text-muted-foreground">No comments yet.</p>}
      {rows.map((c) => (
        <div key={c.id} className="rounded-md border p-3 text-sm">
          <div className="mb-1 text-xs text-muted-foreground">{c.first_name} {c.last_name} · {fmt(c.created_at)}</div>
          <div className="whitespace-pre-wrap">{c.body}</div>
        </div>
      ))}
      {error && <p className="text-sm text-red-800">{error}</p>}
      <form className="space-y-2" onSubmit={add}>
        <textarea className={selectCls} rows={2} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a comment" />
        <Button size="sm" disabled={saving}>Add comment</Button>
      </form>
    </div>
  );
}