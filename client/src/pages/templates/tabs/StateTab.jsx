import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ListFormPanel from "../../../components/ListFormPanel";
import StateForm from "../forms/StateForm";

export default function StateTab({ templateId, states, onChanged }) {
  const columns = ({ edit }) => [
    { key: "name", header: "State name", className: "font-medium" },
    { key: "state_key", header: "Key" },
    { key: "is_initial", header: "Initial", render: (s) => (s.is_initial ? <Badge>Initial</Badge> : "—") },
    { key: "is_final", header: "Final", render: (s) => (s.is_final ? <Badge variant="secondary">Final</Badge> : "—") },
    {
      key: "action", header: "Action", className: "text-right",
      render: (s) => <Button variant="outline" size="sm" onClick={() => edit(s)}>Edit</Button>,
    },
  ];

  return (
    <ListFormPanel
      createLabel="Add state"
      columns={columns}
      rows={states}
      loading={false}
      onSaved={onChanged}
      emptyText="No states yet. Add the first state and mark it as Initial."
      renderForm={(p) => <StateForm {...p} templateId={templateId} states={states} />}
    />
  );
}