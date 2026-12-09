import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TemplateForm from "./forms/TemplateForm";
import StateTab from "./tabs/StateTab";
import LayoutTab from "./tabs/LayoutTab";
import ViewTab from "./tabs/ViewTab";
import WorkflowDiagram from "./WorkflowDiagram";
import { selectTemplateStates, selectTemplateLayouts } from "../../api/templates";
import { getUser } from "../../lib/auth";

// template is null while creating; onBack returns to the list
export default function TemplateEditor({ template: initial, onBack }) {
  const isAdmin = !!getUser()?.is_admin;
  const [template, setTemplate] = useState(initial);
  const [states, setStates] = useState([]);
  const [layouts, setLayouts] = useState([]);
  const [tab, setTab] = useState(isAdmin ? "template" : "view");
  const [error, setError] = useState("");
  const id = template?.id;

  const reload = useCallback(async () => {
    if (!id) return;
    try {
      const [st, ly] = await Promise.all([selectTemplateStates(id), selectTemplateLayouts(id)]);
      setStates(st);
      setLayouts(ly);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, [id]);
  useEffect(() => { reload(); }, [reload]);

  const afterTemplateSaved = (row, message) => {
    const wasNew = !template;
    setTemplate(row);
    setTab(wasNew ? "state" : "view");   // new template: go on to add its states
    alert(message);
  };

  return (
    <div className="space-y-6">
      <div className="relative flex items-center justify-center">
        <Button variant="outline" size="sm" className="absolute left-0" onClick={onBack}>← Templates</Button>
        <h3 className="text-xl font-semibold">
          {template ? template.title : "Create template"}{" "}
          {template && <Badge variant="secondary">{template.template_key}</Badge>}
        </h3>
      </div>

      {error && <p className="mx-auto max-w-2xl rounded-md bg-red-100 px-3 py-2 text-center text-sm text-red-800">{error}</p>}

      <Tabs value={tab} onValueChange={setTab} className="w-full">
        <div className="flex justify-center">
          <TabsList className="h-auto flex-wrap justify-center">
            {isAdmin && <TabsTrigger value="template">{template ? "Edit template" : "Add template"}</TabsTrigger>}
            {isAdmin && <TabsTrigger value="layout" disabled={!template}>Layout form</TabsTrigger>}
            {isAdmin && <TabsTrigger value="state" disabled={!template}>Add state</TabsTrigger>}
            <TabsTrigger value="view" disabled={!template}>View template</TabsTrigger>
            <TabsTrigger value="diagram" disabled={!template}>Workflow diagram</TabsTrigger>
          </TabsList>
        </div>

        {isAdmin && (
          <TabsContent value="template" className="mt-6">
            <TemplateForm item={template} onCancel={onBack} onSaved={afterTemplateSaved} />
          </TabsContent>
        )}

        {isAdmin && template && (
          <TabsContent value="layout" className="mt-6">
            <LayoutTab templateId={id} states={states} layouts={layouts} onChanged={reload} />
          </TabsContent>
        )}

        {isAdmin && template && (
          <TabsContent value="state" className="mt-6">
            <StateTab templateId={id} states={states} onChanged={reload} />
          </TabsContent>
        )}

        {template && (
          <TabsContent value="view" className="mt-6">
            <ViewTab template={template} states={states} layouts={layouts} />
          </TabsContent>
        )}

        {template && (
          <TabsContent value="diagram" className="mt-6">
            <WorkflowDiagram states={states} layouts={layouts} />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}