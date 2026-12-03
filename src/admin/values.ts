import type { ResourceDef } from "./resources";

/** Addis Ababa is UTC+3 all year (no DST). */
const addis = (d: Date) => new Date(d.getTime() + 3 * 3600_000).toISOString();

/** Convert a DB record into the string values the admin form inputs expect. */
export function toFormValues(r: ResourceDef, rec: Record<string, unknown> | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (!rec) return out;
  for (const f of r.fields) {
    const v = rec[f.name];
    if (v === null || v === undefined) continue;
    if (v instanceof Date) out[f.name] = f.type === "datetime" ? addis(v).slice(0, 16) : addis(v).slice(0, 10);
    else if (Array.isArray(v)) out[f.name] = v.join("\n");
    else out[f.name] = String(v);
  }
  return out;
}

export function cellValue(rec: Record<string, unknown>, col: ResourceDef["columns"][number]): string {
  const v = rec[col.name];
  if (col.type === "relation") return v && typeof v === "object" ? String((v as Record<string, unknown>)[col.relationLabel ?? "name"] ?? "—") : "—";
  if (col.type === "boolean") return v ? "Yes" : "No";
  if (col.type === "date") return v instanceof Date ? addis(v).slice(0, 16).replace("T", " ") : "—";
  if (v === null || v === undefined || v === "") return "—";
  return String(v);
}
