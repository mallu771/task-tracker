// "In Progress" -> "IN_PROGRESS" (template, state and layout keys)
export const slugUpper = (s, max = 30) =>
  String(s || "").trim().toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, max);

// "Reason for hold" -> "reason_for_hold" (form field keys)
export const slugLower = (s) => {
  const k = String(s || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40);
  return /^[0-9]/.test(k) ? `f_${k}` : k;
};