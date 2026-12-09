// "Pause form" -> "Pause", "ReAssigned form" -> "ReAssigned"
export const formLabel = (layout) =>
  String(layout?.title || "").replace(/\s*form\s*$/i, "").trim() || layout?.title || "";