import { NextResponse } from "next/server";
import type { PaymentStatus } from "@prisma/client";
import { getCurrentUser } from "@/server/auth";
import { db } from "@/server/db";
import { can } from "@/lib/permissions";
import { audit } from "@/server/audit";
import { memberWhere } from "@/admin/members";
import { STATUS_LABEL } from "@/server/membership";

/** CSV cell: quote, escape, and neutralise spreadsheet formula injection. */
function cell(v: unknown) {
  let s = v === null || v === undefined ? "" : v instanceof Date ? v.toISOString() : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}
const csv = (rows: unknown[][]) => "﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n");

export async function GET(req: Request, { params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  const user = await getCurrentUser();
  const sp = Object.fromEntries(new URL(req.url).searchParams);
  const stamp = new Date().toISOString().slice(0, 10);

  if (kind === "members") {
    if (!user || !can(user.role, "members.view")) return new NextResponse("Not found", { status: 404 });
    const rows = await db.membership.findMany({ where: memberWhere(sp), orderBy: { createdAt: "desc" }, take: 20000, include: { level: { select: { name: true } }, user: { select: { email: true } } } });
    await audit(user.id, "export.members", "Membership", undefined, { count: rows.length });
    const body = csv([
      ["Member number", "Full name", "Email", "Phone", "City", "Level", "Status", "Applied", "Approved", "Expires"],
      ...rows.map((m) => [m.memberNumber, m.fullName, m.user.email, m.phone, m.city, m.level.name, STATUS_LABEL[m.status], m.createdAt, m.approvedAt, m.expiresAt]),
    ]);
    return new NextResponse(body, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="members-${stamp}.csv"`, "Cache-Control": "no-store" } });
  }

  if (kind === "donations") {
    if (!user || !can(user.role, "donations.verify")) return new NextResponse("Not found", { status: 404 });
    const status = ["SUBMITTED", "VERIFIED", "REJECTED"].includes(sp.status) ? (sp.status as PaymentStatus) : undefined;
    const rows = await db.donation.findMany({ where: { status, campaignId: sp.campaign || undefined }, orderBy: { createdAt: "desc" }, take: 20000, include: { campaign: { select: { title: true } } } });
    await audit(user.id, "export.donations", "Donation", undefined, { count: rows.length });
    const body = csv([
      ["Date", "Campaign", "Donor", "Anonymous", "Email", "Phone", "Amount (ETB)", "Method", "Reference", "Status", "Verified at"],
      ...rows.map((d) => [d.createdAt, d.campaign?.title ?? "General support", d.donorName, d.anonymous ? "yes" : "no", d.email, d.phone, d.amount, d.method, d.reference, d.status, d.verifiedAt]),
    ]);
    return new NextResponse(body, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="donations-${stamp}.csv"`, "Cache-Control": "no-store" } });
  }

  return new NextResponse("Not found", { status: 404 });
}
