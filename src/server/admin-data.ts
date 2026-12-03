import "server-only";
import { db } from "./db";
import type { SessionUser } from "./auth";
import { resourceByKey } from "@/admin/resources";

export async function managedTeamIds(userId: string) {
  const u = await db.user.findUnique({ where: { id: userId }, select: { managedTeams: { select: { id: true } } } });
  return u?.managedTeams.map((t) => t.id) ?? [];
}

type AnyDelegate = {
  findMany: (a: unknown) => Promise<Record<string, unknown>[]>;
  count: (a: unknown) => Promise<number>;
  findUnique: (a: unknown) => Promise<Record<string, unknown> | null>;
};
const del = (model: string) => (db as unknown as Record<string, AnyDelegate>)[model];

export const PAGE_SIZE = 25;

export async function listResource(key: string, user: SessionUser, opts: { q?: string; page?: number }) {
  const r = resourceByKey(key)!;
  const where: Record<string, unknown> = {};
  if (r.softDelete) where.archivedAt = null;
  if (opts.q && r.searchField) where[r.searchField] = { contains: opts.q, mode: "insensitive" };
  if (r.teamScoped && user.role === "TEAM_MANAGER") where.teamId = { in: await managedTeamIds(user.id) };
  const page = Math.max(1, opts.page ?? 1);
  const [rows, total] = await Promise.all([
    del(r.model).findMany({ where, orderBy: r.orderBy, include: r.include, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    del(r.model).count({ where }),
  ]);
  return { rows, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function getResourceRecord(key: string, id: string) {
  const r = resourceByKey(key)!;
  return del(r.model).findUnique({ where: { [r.idField ?? "id"]: id } });
}

/** Options for every relation field of a resource. */
export async function relationOptions(key: string) {
  const r = resourceByKey(key)!;
  const out: Record<string, { value: string; label: string }[]> = {};
  for (const f of r.fields) {
    if (f.type !== "relation" || !f.relation) continue;
    const rel = f.relation;
    const rows = await del(rel.model).findMany({ where: rel.where ?? {}, select: { id: true, [rel.labelField]: true, ...(rel.model === "match" ? { kickoff: true } : {}) }, orderBy: rel.model === "match" ? { kickoff: "desc" } : { [rel.labelField]: "asc" }, take: 500 });
    out[f.name] = rows.map((x) => ({
      value: String(x.id),
      label: rel.model === "match" ? `v ${x.opponent} · ${new Date(x.kickoff as Date).toISOString().slice(0, 10)}` : String(x[rel.labelField]),
    }));
  }
  return out;
}
