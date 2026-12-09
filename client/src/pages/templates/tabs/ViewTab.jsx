import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ViewTab({ template, states, layouts }) {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-4">
      <Card>
        <CardHeader><CardTitle>{template.title} <Badge variant="secondary">{template.template_key}</Badge></CardTitle></CardHeader>
        <CardContent className="text-sm">{template.description || <span className="text-muted-foreground">No description</span>}</CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>States</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {states.length === 0 && <p className="text-sm text-muted-foreground">No states yet.</p>}
          {states.map((s) => (
            <Badge key={s.id} variant={s.is_final ? "secondary" : "default"}>
              {s.name}{s.is_initial && " (initial)"}{s.is_final && " (final)"}
            </Badge>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Layout forms</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {layouts.length === 0 && <p className="text-sm text-muted-foreground">No layout forms yet.</p>}
          {layouts.map((l) => (
            <div key={l.id} className="rounded-md border p-3 text-sm">
              <div>
                <b>{l.title}</b> <span className="text-muted-foreground">({l.layout_key})</span>: {l.from_state_name ?? "—"} → {l.end_state_name}
              </div>
              <ul className="mt-2 space-y-1 text-muted-foreground">
                {(l.fields || []).length === 0 && <li>No fields</li>}
                {(l.fields || []).map((f) => (
                  <li key={f.name}>
                    {f.label || f.name} · {f.type} · key: {f.name}{f.required ? " · required" : ""}
                    {f.options?.length ? ` · options: ${f.options.join(", ")}` : ""}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}