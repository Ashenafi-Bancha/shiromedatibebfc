import type { MembershipStatus, Prisma } from "@prisma/client";
import { STATUS_LABEL } from "@/server/membership";

export const STATUS_COLOR: Record<MembershipStatus, string> = {
  DRAFT: "#8a8f8b",
  PENDING_PAYMENT: "#FCEE2E",
  PAYMENT_SUBMITTED: "#1CB6DE",
  UNDER_REVIEW: "#1CB6DE",
  ACTIVE: "#86C23A",
  REJECTED: "#ff5a4e",
  EXPIRED: "#8a8f8b",
  SUSPENDED: "#ff5a4e",
  RENEWAL_PENDING: "#FCEE2E",
};

export function memberWhere(sp: Record<string, string | undefined>): Prisma.MembershipWhereInput {
  const where: Prisma.MembershipWhereInput = {};
  const q = sp.q?.trim().slice(0, 80);
  if (q) where.OR = [{ fullName: { contains: q, mode: "insensitive" } }, { memberNumber: { contains: q, mode: "insensitive" } }, { phone: { contains: q } }, { user: { email: { contains: q, mode: "insensitive" } } }];
  if (sp.status && sp.status in STATUS_LABEL) where.status = sp.status as MembershipStatus;
  if (sp.level) where.levelId = sp.level;
  if (sp.expiring) where.expiresAt = { lte: new Date(Date.now() + 30 * 864e5) };
  const from = sp.from ? new Date(`${sp.from}T00:00:00+03:00`) : null;
  const to = sp.to ? new Date(`${sp.to}T23:59:59+03:00`) : null;
  if ((from && !isNaN(+from)) || (to && !isNaN(+to))) where.createdAt = { ...(from && !isNaN(+from) ? { gte: from } : {}), ...(to && !isNaN(+to) ? { lte: to } : {}) };
  return where;
}

