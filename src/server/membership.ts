import "server-only";
import { randomBytes } from "node:crypto";
import type { MembershipStatus, Prisma } from "@prisma/client";
import { db } from "./db";

/**
 * Allowed membership status transitions. Anything not listed is rejected.
 * The admin cannot, for example, jump from PENDING_PAYMENT straight to ACTIVE
 * without a verified payment (see approveMembership).
 */
export const TRANSITIONS: Record<MembershipStatus, MembershipStatus[]> = {
  DRAFT: ["PENDING_PAYMENT"],
  PENDING_PAYMENT: ["PAYMENT_SUBMITTED", "REJECTED"],
  PAYMENT_SUBMITTED: ["UNDER_REVIEW", "PENDING_PAYMENT", "REJECTED"],
  UNDER_REVIEW: ["ACTIVE", "PENDING_PAYMENT", "REJECTED"],
  ACTIVE: ["SUSPENDED", "EXPIRED", "RENEWAL_PENDING"],
  RENEWAL_PENDING: ["ACTIVE", "EXPIRED", "SUSPENDED"],
  EXPIRED: ["RENEWAL_PENDING"],
  SUSPENDED: ["ACTIVE", "EXPIRED"],
  REJECTED: ["PENDING_PAYMENT"],
};

export const STATUS_LABEL: Record<MembershipStatus, string> = {
  DRAFT: "Draft",
  PENDING_PAYMENT: "Pending payment",
  PAYMENT_SUBMITTED: "Payment submitted",
  UNDER_REVIEW: "Under review",
  ACTIVE: "Active",
  REJECTED: "Rejected",
  EXPIRED: "Expired",
  SUSPENDED: "Suspended",
  RENEWAL_PENDING: "Renewal pending",
};

export class TransitionError extends Error {}

export async function transition(
  tx: Prisma.TransactionClient,
  membershipId: string,
  to: MembershipStatus,
  actorId: string | null,
  note?: string,
  extra: Prisma.MembershipUpdateInput = {},
) {
  const m = await tx.membership.findUniqueOrThrow({ where: { id: membershipId } });
  if (!TRANSITIONS[m.status].includes(to)) throw new TransitionError(`Cannot move a membership from ${STATUS_LABEL[m.status]} to ${STATUS_LABEL[to]}.`);
  await tx.membership.update({ where: { id: membershipId }, data: { status: to, ...extra } });
  await tx.membershipVerification.create({ data: { membershipId, fromStatus: m.status, toStatus: to, actorId, note } });
  return m;
}

/** Sequential, human-readable number (STFC-2026-00042). Not used for verification: the QR uses verifyToken. */
export async function nextMemberNumber(tx: Prisma.TransactionClient) {
  const year = new Date().getFullYear();
  const prefix = `STFC-${year}-`;
  const last = await tx.membership.findFirst({ where: { memberNumber: { startsWith: prefix } }, orderBy: { memberNumber: "desc" }, select: { memberNumber: true } });
  const n = last?.memberNumber ? Number(last.memberNumber.slice(prefix.length)) + 1 : 1;
  return `${prefix}${String(n).padStart(5, "0")}`;
}

export const newVerifyToken = () => randomBytes(18).toString("base64url");

export async function memberForUser(userId: string) {
  return db.membership.findUnique({
    where: { userId },
    include: { level: true, payments: { orderBy: { createdAt: "desc" } }, verifications: { orderBy: { createdAt: "desc" }, take: 10 } },
  });
}
