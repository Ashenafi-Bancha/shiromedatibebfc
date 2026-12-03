import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import type { Permission } from "@/lib/permissions";

export async function audit(
  actorId: string | null,
  action: string,
  entity: string,
  entityId?: string,
  meta?: Prisma.InputJsonValue,
) {
  await db.auditLog.create({ data: { actorId, action, entity, entityId, meta } }).catch((e) => console.error("[audit]", e));
}

/** In-app notification. Keep personal details (phone, email, amounts) out of the text. */
export async function notify(input: {
  permission?: Permission;
  userId?: string;
  type: string;
  title: string;
  body?: string;
  href?: string;
}) {
  await db.notification.create({ data: input }).catch((e) => console.error("[notify]", e));
}
