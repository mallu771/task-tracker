import { useState } from "react";
import { Button } from "@/components/ui/button";
import DataTable from "./DataTable";

/**
 * columns:    ({ edit }) => [ ...columns ]       edit(row, extra) opens the form
 * renderForm: ({ item, extra, onCancel, onSaved }) => <Form />   item is null when creating
 * toolbar:    JSX shown on the same row as the Create button (for example a search box)
 * footer:     JSX shown under the table (for example pagination)
 * onRowEdit:  optional. Edit calls it instead of opening a form (to open another page)
 */
export default function ListFormPanel({
  createLabel,
  columns,
  rows,
  loading,
  error,
  canCreate = true,
  toolbar,
  footer,
  renderForm,
  onSaved,
  onRowEdit,
  emptyText,
}) {
  const [view, setView] = useState({ type: "list" }); // list | create | edit

  const goList = () => setView({ type: "list" });
  const edit = (item, extra) =>
    onRowEdit ? onRowEdit(item, extra) : setView({ type: "edit", item, extra });

  const saved = async (message) => {
    goList();
    await onSaved?.();
    if (message) alert(message);
  };

  if (view.type !== "list") {
    return (
      <div key={`${view.type}-${view.item?.id ?? "new"}-${view.extra?.id ?? ""}`}>
        {renderForm({
          item: view.type === "edit" ? view.item : null,
          extra: view.extra,
          onCancel: goList,
          onSaved: saved,
        })}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {(canCreate || toolbar) && (
        <div className={`flex flex-wrap items-center gap-3 ${toolbar ? "" : "justify-center"}`}>
          {canCreate && <Button onClick={() => setView({ type: "create" })}>{createLabel}</Button>}
          {toolbar}
        </div>
      )}
      {error && (
        <p className="mx-auto max-w-2xl rounded-md bg-red-100 px-3 py-2 text-center text-sm text-red-800">{error}</p>
      )}
      <DataTable columns={columns({ edit })} rows={rows} loading={loading} emptyText={emptyText} />
      {footer}
    </div>
  );
}