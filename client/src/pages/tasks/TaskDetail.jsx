import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ViewTab from "./detail/ViewTab";
import EditTab from "./detail/EditTab";
import AddChildTab from "./detail/AddChildTab";
import PeoplePanel from "./detail/PeoplePanel";
import CommentsTab from "./detail/CommentsTab";
import ChangesTab from "./detail/ChangesTab";
import TransitionForm from "./TransitionForm";
import WorkflowDiagram from "../templates/WorkflowDiagram";
import { formLabel } from "../../helpers/formLabel";
import { selectTask, selectTaskTransitions, selectChildren } from "../../api/tasks";
import { selectTemplateStates, selectTemplateLayouts } from "../../api/templates";

export default function TaskDetail() {
  const taskId = Number(useParams().id);
  const [task, setTask] = useState(null);
  const [transitions, setTransitions] = useState([]);
  const [childTasks, setChildTasks] = useState([]);
  const [wf, setWf] = useState({ states: [], layouts: [] });
  const [tab, setTab] = useState("view");
  const [bottomTab, setBottomTab] = useState("comments");
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const t = await selectTask(taskId);
      if (!t) { setError("Task not found"); return; }
      const [tr, ch, states, layouts] = await Promise.all([
        selectTaskTransitions(t),
        selectChildren(taskId),
        selectTemplateStates(t.template_id),
        selectTemplateLayouts(t.template_id),
      ]);
      setTask(t);
      setTransitions(tr);
      setChildTasks(ch);
      setWf({ states, layouts });
      setReloadKey((k) => k + 1);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, [taskId]);

  // opening another task (a parent or a child) starts again on the View tab
  useEffect(() => { setTask(null); setTab("view"); load(); }, [load]);

  // after a save: reload, go back to View, show the message
  const refresh = async (message) => {
    await load();
    setTab("view");
    if (message) alert(message);
  };

  if (!task) {
    return (
      <div className="space-y-3">
        {error ? <p className="text-sm text-destructive">{error}</p> : <p className="text-muted-foreground">Loading…</p>}
        <Link className="text-sm underline" to="/tasks">← All tasks</Link>
      </div>
    );
  }

  const locked = task.is_locked;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        {task.parent_id ? (
          <Link className="text-sm underline" to={`/tasks/${task.parent_id}`}>← Parent #{task.parent_id} {task.parent_title}</Link>
        ) : (
          <Link className="text-sm underline" to="/tasks">← All tasks</Link>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-semibold">{task.project_key}-{task.id}: {task.title}</h2>
          <Badge>{task.state_name}</Badge>
          {locked && <Badge variant="secondary">Locked</Badge>}
        </div>
      </div>

      {error && <p className="rounded-md bg-red-100 px-3 py-2 text-sm text-red-800">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Tabs value={tab} onValueChange={setTab} className="min-w-0">
          <TabsList className="h-auto flex-wrap justify-start">
            <TabsTrigger value="view">View</TabsTrigger>
            <TabsTrigger value="edit" disabled={locked}>Edit</TabsTrigger>
            {transitions.map((l) => (
              <TabsTrigger key={l.id} value={`next-${l.id}`} title={`${l.title} → ${l.end_state_name}`}>
                {formLabel(l)}
              </TabsTrigger>
            ))}
            <TabsTrigger value="child" disabled={locked}>Add Child</TabsTrigger>
          </TabsList>

          <TabsContent value="view" className="mt-4">
            <ViewTab task={task} childTasks={childTasks} />
          </TabsContent>
          <TabsContent value="edit" className="mt-4">
            <EditTab task={task} onCancel={() => setTab("view")} onSaved={refresh} />
          </TabsContent>
          {transitions.map((l) => (
            <TabsContent key={l.id} value={`next-${l.id}`} className="mt-4">
              <TransitionForm task={task} layout={l} onCancel={() => setTab("view")} onSaved={refresh} />
            </TabsContent>
          ))}
          <TabsContent value="child" className="mt-4">
            <AddChildTab parent={task} onCancel={() => setTab("view")} onSaved={refresh} />
          </TabsContent>
        </Tabs>

        <PeoplePanel task={task} onChanged={load} />
      </div>

      <Tabs value={bottomTab} onValueChange={setBottomTab}>
        <TabsList>
          <TabsTrigger value="comments">Comments</TabsTrigger>
          <TabsTrigger value="changes">History</TabsTrigger>
          <TabsTrigger value="diagram">Workflow diagram</TabsTrigger>
        </TabsList>
        <TabsContent value="comments" className="mt-4">
          <CommentsTab taskId={taskId} reloadKey={reloadKey} />
        </TabsContent>
        <TabsContent value="changes" className="mt-4">
          <ChangesTab taskId={taskId} reloadKey={reloadKey} />
        </TabsContent>
        <TabsContent value="diagram" className="mt-4">
          <WorkflowDiagram states={wf.states} layouts={wf.layouts} currentId={task.state_id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}