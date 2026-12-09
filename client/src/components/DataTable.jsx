import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

/**
 * columns: [{
 *   key:         "email"                       field name in the row
 *   header:      "Email"                       column title
 *   render:      (row, index) => JSX           optional custom cell
 *   className:   "text-right"                  optional cell class
 *   headerClassName: "text-right"              optional header class
 * }]
 * rows:      array of objects
 * rowKey:    field used as React key (default "id")
 */
export default function DataTable({
  columns = [],
  rows = [],
  loading = false,
  rowKey = "id",
  emptyText = "No data found.",
  onRowClick,
}) {
  const span = columns.length || 1;

  return (
    <div className="rounded-md border bg-background">
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((c) => (
              <TableHead key={c.key ?? c.header} className={c.headerClassName ?? c.className}>
                {c.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody>
          {loading && (
            <TableRow>
              <TableCell colSpan={span} className="text-center text-muted-foreground">Loading…</TableCell>
            </TableRow>
          )}

          {!loading && rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={span} className="text-center text-muted-foreground">{emptyText}</TableCell>
            </TableRow>
          )}

          {!loading &&
            rows.map((row, i) => (
              <TableRow
                key={row[rowKey] ?? i}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={onRowClick ? "cursor-pointer" : undefined}
              >
                {columns.map((c) => (
                  <TableCell key={c.key ?? c.header} className={c.className}>
                    {c.render ? c.render(row, i) : (row[c.key] ?? "—")}
                  </TableCell>
                ))}
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </div>
  );
}