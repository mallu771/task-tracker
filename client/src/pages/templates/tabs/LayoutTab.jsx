import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ListFormPanel from "../../../components/ListFormPanel";
import LayoutForm from "../forms/LayoutForm";

export default function LayoutTab({ templateId, states, layouts, onChanged }) {
  const columns = ({ edit }) => [
    { key: "title", header: "Title", className: "font-medium" },
    { key: "layout_key", header: "Key" },
    {
      key: "transition", header: "Transition",
      render: (l) => (
        <span className="flex items-center gap-1">
          <Badge variant="outline">{l.from_state_name ?? "—"}</Badge>→<Badge variant="outline">{l.end_state_name}</Badge>
        </span>
      ),
    },
    { key: "fields", header: "Fields", render: (l) => (l.fields || []).length },
    {
      key: "action", header: "Action", className: "text-right",
      render: (l) => <Button variant="outline" size="sm" onClick={() => edit(l)}>Edit</Button>,
    },
  ];

  return (
    <div className="space-y-3">
      {states.length < 2 && (
        <p className="text-center text-sm text-muted-foreground">
          Add at least two states in the "Add state" tab before creating a layout form.
        </p>
      )}
      <ListFormPanel
        createLabel="Create layout form"
        canCreate={states.length >= 2}
        columns={columns}
        rows={layouts}
        loading={false}
        onSaved={onChanged}
        emptyText="No layout forms yet."
        renderForm={(p) => <LayoutForm {...p} templateId={templateId} states={states} />}
      />
    </div>
  );
}