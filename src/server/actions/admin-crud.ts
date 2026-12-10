"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import { db } from "@/server/db";
import { requirePermission } from "@/server/auth";
import { audit } from "@/server/audit";
import { publicUrl, saveUpload, UploadError } from "@/server/storage";
import { resourceByKey, type FieldDef, type ResourceDef } from "@/admin/resources";
import { echo, type FormState } from "@/lib/form";
import { slugify } from "@/lib/site";
import { managedTeamIds } from "@/server/admin-data";

type Delegate = {
  findUnique: (a: unknown) => Promise<Record<string, unknown> | null>;
  findFirst: (a: unknown) => Promise<Record<string, unknown> | null>;
  create: (a: unknown) => Promise<Record<string, unknown>>;
  update: (a: unknown) => Promise<Record<string, unknown>>;
  delete: (a: unknown) => Promise<unknown>;
};
const delegate = (model: string) => (db as unknown as Record<string, Delegate>)[model];

/** Field nullability from the Prisma schema, so empty inputs map to null or "" correctly. */
function schemaField(model: string, field: string) {
  const m = Prisma.dmmf.datamodel.models.find((x) => x.name.toLowerCase() === model.toLowerCase());
  return m?.fields.find((f) => f.name === field);
}

class FieldError extends Error {
  constructor(public field: string, msg: string) {
    super(msg);
  }
}

async function parseField(r: ResourceDef, f: FieldDef, fd: FormData): Promise<unknown> {
  const sf = schemaField(r.model, f.name);
  const nullable = sf ? !sf.isRequired : true;
  const raw = fd.get(f.name);
  const str = typeof raw === "string" ? raw.trim() : "";
  const empty = (): unknown => {
    if (f.required) throw new FieldError(f.name, `${f.label} is required`);
    if (nullable) return null;
    if (f.type === "number") return f.default ?? 0;
    return "";
  };

  switch (f.type) {
    case "boolean":
      return raw === "on";
    case "number": {
      if (!str) return empty();
      const n = Number(str);
      if (!Number.isInteger(n)) throw new FieldError(f.name, "Enter a whole number");
      if (f.min !== undefined && n < f.min) throw new FieldError(f.name, `Minimum is ${f.min}`);
      if (f.max !== undefined && n > f.max) throw new FieldError(f.name, `Maximum is ${f.max}`);
      return n;
    }
    case "date":
    case "datetime": {
      if (!str) return empty();
      // Admin enters Addis Ababa local time (UTC+3, no DST)
      const d = new Date(f.type === "date" ? `${str}T00:00:00+03:00` : `${str}:00+03:00`);
      if (isNaN(+d)) throw new FieldError(f.name, "Enter a valid date");
      return d;
    }
    case "tags": {
      const list = str.split(/[\n,]/).map((t) => t.trim()).filter(Boolean).slice(0, 40);
      if (f.required && !list.length) throw new FieldError(f.name, `${f.label} is required`);
      return list;
    }
    case "select": {
      if (!str) return empty();
      if (f.options && !f.options.some((o) => o.value === str)) throw new FieldError(f.name, "Choose a valid option");
      return str;
    }
    case "relation": {
      if (!str) return empty();
      if (!/^[a-z0-9]{10,40}$/i.test(str)) throw new FieldError(f.name, "Invalid selection");
      return str;
    }
    case "image": {
      const file = fd.get(`${f.name}__file`);
      if (file instanceof File && file.size > 0) {
        try {
          return publicUrl(await saveUpload(file, { visibility: "public", folder: r.key, maxBytes: 8 * 1024 * 1024 }));
        } catch (e) {
          if (e instanceof UploadError) throw new FieldError(f.name, e.message);
          throw e;
        }
      }
      if (!str) return empty();
      // Images are shown with next/image, which only serves this site's own files: an outside image
      // link would break the page. Outside links are allowed only for videos (a YouTube link in Media).
      const isVideo = r.model === "media" && fd.get("kind") === "VIDEO";
      if (isVideo) {
        if (!/^https:\/\/[^\s"'<>]+$/.test(str)) throw new FieldError(f.name, "Paste the full video link, starting with https://");
        return str.slice(0, 500);
      }
      if (!/^\/(?!\/)[\w\-./]+$/.test(str)) throw new FieldError(f.name, "Upload the image here, or use a site path such as /images/…");
      return str;
    }
    case "url": {
      if (!str) return empty();
      if (!/^https?:\/\/[^\s"'<>]+$/.test(str)) throw new FieldError(f.name, "Enter a full link starting with https://");
      return str.slice(0, 500);
    }
    case "email": {
      if (!str) return empty();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str)) throw new FieldError(f.name, "Enter a valid email");
      return str.toLowerCase();
    }
    case "color": {
      if (!str) return empty();
      if (!/^#[0-9a-f]{6}$/i.test(str)) throw new FieldError(f.name, "Use a hex colour like #FCEE2E");
      return str.toUpperCase();
    }
    default: {
      if (!str) return empty();
      const max = f.max ?? (f.type === "text" ? 200 : 20000);
      if (str.length > max) throw new FieldError(f.name, `Keep it under ${max} characters`);
      return str;
    }
  }
}

async function uniqueSlug(model: string, base: string, exceptId?: string) {
  const d = delegate(model);
  const root = base || randomBytes(3).toString("hex");
  let candidate = root;
  for (let i = 2; i < 50; i++) {
    const hit = await d.findFirst({ where: { slug: candidate, ...(exceptId ? { NOT: { id: exceptId } } : {}) }, select: { id: true } });
    if (!hit) return candidate;
    candidate = `${root}-${i}`;
  }
  return `${root}-${randomBytes(3).toString("hex")}`;
}

export async function saveResource(key: string, id: string | null, _: FormState, fd: FormData): Promise<FormState> {
  const r = resourceByKey(key);
  if (!r) return { ok: false, message: "Unknown module." };
  const user = await requirePermission(r.permission);
  if (!id && r.noCreate) return { ok: false, message: "New records can't be created here." };
  const values = echo(fd);
  const idField = r.idField ?? "id";
  const d = delegate(r.model);

  const data: Record<string, unknown> = {};
  try {
    for (const f of r.fields) data[f.name] = await parseField(r, f, fd);
  } catch (e) {
    if (e instanceof FieldError) return { ok: false, message: "Please check the highlighted fields.", errors: { [e.field]: e.message }, values };
    throw e;
  }

  // Team managers may only write records for their own teams.
  if (r.teamScoped && user.role === "TEAM_MANAGER") {
    const teams = await managedTeamIds(user.id);
    if (!data.teamId || !teams.includes(String(data.teamId))) return { ok: false, errors: { teamId: "You can only manage your assigned teams." }, values };
    if (id) {
      const existing = await d.findUnique({ where: { id }, select: { teamId: true } });
      if (!existing || !teams.includes(String(existing.teamId))) return { ok: false, message: "You can't edit this record." };
    }
  }

  if ("slug" in data && !data.slug) {
    if (r.model === "match") {
      const team = data.teamId ? await db.team.findUnique({ where: { id: String(data.teamId) }, select: { slug: true } }) : null;
      const date = data.kickoff instanceof Date ? data.kickoff.toISOString().slice(0, 10) : "";
      data.slug = await uniqueSlug(r.model, slugify(`${team?.slug ?? "stfc"}-v-${data.opponent}-${date}`), id ?? undefined);
    } else if (r.slugFrom) {
      data.slug = await uniqueSlug(r.model, slugify(String(data[r.slugFrom] ?? "")), id ?? undefined);
    }
  } else if (typeof data.slug === "string") {
    data.slug = slugify(data.slug);
    data.slug = await uniqueSlug(r.model, String(data.slug), id ?? undefined);
  }

  if (r.model === "newsArticle" && data.published && !data.publishedAt) data.publishedAt = new Date();
  if (r.model === "newsArticle" && !id) data.authorId = user.id;
  if (r.model === "team" && data.isMainTeam) {
    await db.team.updateMany({ where: { isMainTeam: true, ...(id ? { NOT: { id } } : {}) }, data: { isMainTeam: false } });
  }

  let saved: Record<string, unknown>;
  try {
    saved = id ? await d.update({ where: { [idField]: id }, data }) : await d.create({ data });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === "P2002") return { ok: false, message: "A record with the same unique value already exists.", values };
      if (e.code === "P2003") return { ok: false, message: "One of the selected related records no longer exists.", values };
      if (e.code === "P2025") return { ok: false, message: "This record no longer exists." };
    }
    throw e;
  }
  await audit(user.id, id ? "update" : "create", r.model, String(saved[idField]));
  revalidatePath("/", "layout");
  if (!id) redirect(`/admin/content/${r.key}/${saved[idField]}?saved=1`);
  return { ok: true, message: "Saved.", values };
}

export async function deleteResource(key: string, id: string) {
  const r = resourceByKey(key);
  if (!r || r.noDelete) return;
  const user = await requirePermission(r.permission);
  const d = delegate(r.model);
  if (r.teamScoped && user.role === "TEAM_MANAGER") {
    const teams = await managedTeamIds(user.id);
    const existing = await d.findUnique({ where: { id }, select: { teamId: true } });
    if (!existing || !teams.includes(String(existing.teamId))) return;
  }
  try {
    if (r.softDelete) await d.update({ where: { id }, data: { archivedAt: new Date(), published: false } });
    else await d.delete({ where: { id } });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2003") {
      redirect(`/admin/content/${r.key}/${id}?error=in-use`);
    }
    throw e;
  }
  await audit(user.id, r.softDelete ? "archive" : "delete", r.model, id);
  revalidatePath("/", "layout");
  redirect(`/admin/content/${r.key}`);
}
