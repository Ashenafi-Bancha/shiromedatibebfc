"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/server/db";
import { hashPassword, requirePermission, requireStaff } from "@/server/auth";
import { audit, notify } from "@/server/audit";
import { newVerifyToken, nextMemberNumber, transition, TransitionError } from "@/server/membership";
import { echo, fromZod, type FormState } from "@/lib/form";
import type { MembershipStatus } from "@prisma/client";

const note = (fd: FormData, k = "note") => String(fd.get(k) ?? "").trim().slice(0, 1000) || undefined;
const back = (path: string, msg?: string) => redirect(msg ? `${path}${path.includes("?") ? "&" : "?"}msg=${encodeURIComponent(msg)}` : path);

// ───────────── Membership payments ─────────────
export async function verifyPayment(paymentId: string, fd: FormData) {
  const user = await requirePermission("payments.verify");
  const decision = fd.get("decision") === "reject" ? "REJECTED" : "VERIFIED";
  const p = await db.membershipPayment.findUnique({ where: { id: paymentId }, include: { membership: true } });
  if (!p || p.status !== "SUBMITTED") back("/admin/payments", "Payment was already processed.");
  const adminNote = note(fd);
  if (decision === "REJECTED" && !adminNote) back(`/admin/members/${p!.membershipId}`, "Add a reason when rejecting a payment.");
  await db.$transaction(async (tx) => {
    await tx.membershipPayment.update({ where: { id: paymentId }, data: { status: decision, verifiedById: user.id, verifiedAt: new Date(), adminNote } });
    const m = p!.membership;
    if (decision === "VERIFIED" && m.status === "PAYMENT_SUBMITTED") await transition(tx, m.id, "UNDER_REVIEW", user.id, "Payment verified");
    if (decision === "REJECTED" && m.status === "PAYMENT_SUBMITTED") await transition(tx, m.id, "PENDING_PAYMENT", user.id, adminNote);
  });
  await audit(user.id, `payment.${decision.toLowerCase()}`, "MembershipPayment", paymentId, { amount: p!.amount });
  await notify({ userId: p!.membership.userId, type: "payment", title: decision === "VERIFIED" ? "Your payment was verified" : "We couldn't verify your payment", body: decision === "REJECTED" ? adminNote : undefined, href: "/account" });
  revalidatePath("/admin", "layout");
  back(`/admin/members/${p!.membershipId}`, decision === "VERIFIED" ? "Payment verified." : "Payment rejected.");
}

// ───────────── Membership decisions ─────────────
const ACTIONS = ["approve", "reject", "correction", "suspend", "reactivate", "expire", "review"] as const;

export async function membershipAction(membershipId: string, fd: FormData) {
  const user = await requirePermission("members.manage");
  const action = String(fd.get("action")) as (typeof ACTIONS)[number];
  if (!ACTIONS.includes(action)) return;
  const reason = note(fd);
  const m = await db.membership.findUnique({ where: { id: membershipId }, include: { level: true, payments: true } });
  if (!m) back("/admin/members");
  const path = `/admin/members/${membershipId}`;
  try {
    await db.$transaction(async (tx) => {
      switch (action) {
        case "approve": {
          const purpose = m!.status === "RENEWAL_PENDING" ? "RENEWAL" : "NEW";
          // A renewal needs a payment verified for THIS renewal request, not an older one.
          const since =
            purpose === "RENEWAL"
              ? (await tx.membershipVerification.findFirst({ where: { membershipId: m!.id, toStatus: "RENEWAL_PENDING" }, orderBy: { createdAt: "desc" } }))?.createdAt ?? new Date(0)
              : new Date(0);
          const paid = m!.payments.some((p) => p.status === "VERIFIED" && p.purpose === purpose && p.createdAt >= since);
          if (!paid) throw new TransitionError("Verify a payment before approving this membership.");
          const start = purpose === "RENEWAL" && m!.expiresAt && m!.expiresAt > new Date() ? m!.expiresAt : new Date();
          const expiresAt = new Date(start);
          expiresAt.setMonth(expiresAt.getMonth() + m!.level.durationMonths);
          const memberNumber = m!.memberNumber ?? (await nextMemberNumber(tx));
          await transition(tx, m!.id, "ACTIVE", user.id, reason ?? "Approved", {
            memberNumber,
            verifyToken: m!.verifyToken ?? newVerifyToken(),
            approvedAt: m!.approvedAt ?? new Date(),
            expiresAt,
            correctionNote: null,
          });
          if (!m!.memberNumber) await tx.digitalMembershipCard.create({ data: { membershipId: m!.id, memberNumber } });
          break;
        }
        case "review":
          await transition(tx, m!.id, "UNDER_REVIEW", user.id, reason);
          break;
        case "reject":
          if (!reason) throw new TransitionError("Add a reason when rejecting.");
          await transition(tx, m!.id, "REJECTED", user.id, reason, { correctionNote: reason });
          break;
        case "correction":
          if (!reason) throw new TransitionError("Describe what needs correcting.");
          await transition(tx, m!.id, m!.status === "PENDING_PAYMENT" ? "REJECTED" : "PENDING_PAYMENT", user.id, reason, { correctionNote: reason });
          break;
        case "suspend":
          await transition(tx, m!.id, "SUSPENDED", user.id, reason);
          break;
        case "reactivate":
          await transition(tx, m!.id, "ACTIVE", user.id, reason);
          break;
        case "expire":
          await transition(tx, m!.id, "EXPIRED", user.id, reason, { expiresAt: new Date() });
          break;
      }
    });
  } catch (e) {
    if (e instanceof TransitionError) back(path, e.message);
    throw e;
  }
  await audit(user.id, `membership.${action}`, "Membership", membershipId, reason ? { reason } : undefined);
  const titles: Partial<Record<typeof action, string>> = {
    approve: "Your membership is active — your digital ID is ready",
    reject: "Your membership application needs attention",
    correction: "Please update your membership details",
    suspend: "Your membership has been suspended",
    reactivate: "Your membership is active again",
  };
  if (titles[action]) await notify({ userId: m!.userId, type: "membership", title: titles[action]!, body: action === "approve" ? undefined : reason, href: "/account" });
  revalidatePath("/admin", "layout");
  back(path, "Membership updated.");
}

export async function changeMembershipLevel(membershipId: string, fd: FormData) {
  const user = await requirePermission("members.manage");
  const levelId = String(fd.get("levelId") ?? "");
  const level = await db.membershipLevel.findUnique({ where: { id: levelId } });
  if (!level) back(`/admin/members/${membershipId}`, "Choose a valid level.");
  await db.membership.update({ where: { id: membershipId }, data: { levelId } });
  await audit(user.id, "membership.level", "Membership", membershipId, { levelId });
  back(`/admin/members/${membershipId}`, "Level changed.");
}

export async function setExpiry(membershipId: string, fd: FormData) {
  const user = await requirePermission("members.manage");
  const v = String(fd.get("expiresAt") ?? "");
  const d = v ? new Date(`${v}T23:59:59+03:00`) : null;
  if (v && isNaN(+d!)) back(`/admin/members/${membershipId}`, "Invalid date.");
  await db.membership.update({ where: { id: membershipId }, data: { expiresAt: d } });
  await audit(user.id, "membership.expiry", "Membership", membershipId, { expiresAt: v });
  back(`/admin/members/${membershipId}`, "Expiry updated.");
}

/** Reissue: new QR token (old QR stops working) and a new card record. Member number is kept. */
export async function reissueCard(membershipId: string) {
  const user = await requirePermission("members.manage");
  const m = await db.membership.findUnique({ where: { id: membershipId } });
  if (!m?.memberNumber) back(`/admin/members/${membershipId}`, "No card has been issued yet.");
  await db.$transaction([
    db.digitalMembershipCard.updateMany({ where: { membershipId, revokedAt: null }, data: { revokedAt: new Date() } }),
    db.digitalMembershipCard.create({ data: { membershipId, memberNumber: m!.memberNumber! } }),
    db.membership.update({ where: { id: membershipId }, data: { verifyToken: newVerifyToken() } }),
  ]);
  await audit(user.id, "membership.reissue", "Membership", membershipId);
  await notify({ userId: m!.userId, type: "membership", title: "Your member ID was reissued", body: "Your previous QR code no longer works.", href: "/account" });
  back(`/admin/members/${membershipId}`, "Card reissued. The old QR code is now invalid.");
}

// ───────────── Donations ─────────────
export async function verifyDonation(id: string, fd: FormData) {
  const user = await requirePermission("donations.verify");
  const decision = fd.get("decision") === "reject" ? "REJECTED" : "VERIFIED";
  const adminNote = note(fd);
  const d = await db.donation.findUnique({ where: { id } });
  if (!d || d.status !== "SUBMITTED") back("/admin/donations", "Already processed.");
  if (decision === "REJECTED" && !adminNote) back("/admin/donations", "Add a reason when rejecting.");
  await db.donation.update({ where: { id }, data: { status: decision, verifiedById: user.id, verifiedAt: new Date(), adminNote } });
  await audit(user.id, `donation.${decision.toLowerCase()}`, "Donation", id, { amount: d!.amount });
  revalidatePath("/", "layout");
  back("/admin/donations", decision === "VERIFIED" ? "Contribution verified and added to totals." : "Contribution rejected.");
}

// ───────────── Sponsorship inquiries ─────────────
const inquiryUpdate = z.object({
  status: z.enum(["NEW", "REVIEWED", "CONTACTED", "NEGOTIATION", "APPROVED", "REJECTED", "CLOSED"]),
  assigneeId: z.string().optional().transform((v) => v || null),
  addNote: z.string().trim().max(2000).optional(),
});

export async function updateInquiry(id: string, fd: FormData) {
  const user = await requirePermission("inquiries.manage");
  const parsed = inquiryUpdate.safeParse(Object.fromEntries(fd));
  if (!parsed.success) back(`/admin/inquiries/${id}`, "Invalid update.");
  const { status, assigneeId, addNote } = parsed.data!;
  const cur = await db.sponsorshipInquiry.findUnique({ where: { id } });
  if (!cur) back("/admin/inquiries");
  const stamp = new Date().toISOString().slice(0, 16).replace("T", " ");
  const notes = addNote ? `${cur!.internalNotes ? cur!.internalNotes + "\n\n" : ""}[${stamp} · ${user.name}] ${addNote}` : cur!.internalNotes;
  await db.sponsorshipInquiry.update({ where: { id }, data: { status, assigneeId, internalNotes: notes } });
  await audit(user.id, "inquiry.update", "SponsorshipInquiry", id, { status });
  if (assigneeId && assigneeId !== cur!.assigneeId) await notify({ userId: assigneeId, type: "inquiry", title: "A sponsorship inquiry was assigned to you", href: `/admin/inquiries/${id}` });
  back(`/admin/inquiries/${id}`, "Inquiry updated.");
}

// ───────────── Contact messages ─────────────
export async function updateMessage(id: string, fd: FormData) {
  const user = await requirePermission("messages.manage");
  const status = z.enum(["NEW", "READ", "REPLIED", "ARCHIVED"]).safeParse(fd.get("status"));
  if (!status.success) return;
  const addNote = note(fd, "addNote");
  const cur = await db.contactMessage.findUnique({ where: { id } });
  if (!cur) return;
  await db.contactMessage.update({ where: { id }, data: { status: status.data, notes: addNote ? `${cur.notes ? cur.notes + "\n" : ""}[${user.name}] ${addNote}` : cur.notes } });
  await audit(user.id, "message.update", "ContactMessage", id, { status: status.data });
  back(`/admin/messages?open=${id}`, "Message updated.");
}

// ───────────── Site settings ─────────────
const lines = (v: FormDataEntryValue | null) => String(v ?? "").split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 20);
const urlOrNull = z.string().trim().max(300).transform((v) => v || null).refine((v) => !v || /^https?:\/\//.test(v), "Use a full https:// link");

const settingsSchema = z.object({
  clubName: z.string().trim().min(2).max(80),
  clubNameAmharic: z.string().trim().max(120).transform((v) => v || null),
  foundedLabel: z.string().trim().min(2).max(30),
  mottoAmharic: z.string().trim().max(300),
  motto: z.string().trim().max(300),
  heroHeadline: z.string().trim().min(5).max(140),
  heroIntro: z.string().trim().max(400),
  introText: z.string().trim().max(1500),
  history: z.string().trim().max(8000),
  mission: z.string().trim().max(800),
  vision: z.string().trim().max(800),
  philosophy: z.string().trim().max(1500),
  communityImpact: z.string().trim().max(1500),
  ambitions: z.string().trim().max(1500),
  supporterCount: z.string().transform((v) => (v ? Number(v) : null)).refine((v) => v === null || (Number.isInteger(v) && v >= 0), "Enter a whole number"),
  email: z.string().trim().max(160).transform((v) => v || null).refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Enter a valid email"),
  phone: z.string().trim().max(30).transform((v) => v || null),
  address: z.string().trim().max(200).transform((v) => v || null),
  facebook: urlOrNull,
  instagram: urlOrNull,
  tiktok: urlOrNull,
  youtube: urlOrNull,
  telegram: urlOrNull,
  x: urlOrNull,
  paymentInstructions: z.string().trim().max(3000),
  heroHeadlineAm: z.string().trim().max(200),
  heroIntroAm: z.string().trim().max(600),
  introTextAm: z.string().trim().max(3000),
  historyAm: z.string().trim().max(8000),
  missionAm: z.string().trim().max(1000),
  visionAm: z.string().trim().max(1000),
  philosophyAm: z.string().trim().max(2000),
  communityImpactAm: z.string().trim().max(2000),
  ambitionsAm: z.string().trim().max(2000),
  paymentInstructionsAm: z.string().trim().max(3000),
  cbeAccount: z.string().trim().regex(/^[0-9 ]{0,30}$/, "Digits only").transform((v) => v.replace(/\s/g, "")),
  telebirrNumber: z.string().trim().regex(/^\+?[0-9 ]{0,20}$/, "Digits only").transform((v) => v.replace(/\s/g, "")),
  seoTitle: z.string().trim().max(70).transform((v) => v || null),
  seoDescription: z.string().trim().max(170).transform((v) => v || null),
});

export async function saveSettings(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requirePermission("settings.manage");
  const values = echo(fd);
  const parsed = settingsSchema.safeParse(values);
  if (!parsed.success) return fromZod(parsed.error, values);
  await db.siteSettings.update({
    where: { id: 1 },
    data: { ...parsed.data, coreValues: lines(fd.get("coreValues")), objectives: lines(fd.get("objectives")), coreValuesAm: lines(fd.get("coreValuesAm")), objectivesAm: lines(fd.get("objectivesAm")), supporterCountConfirmed: fd.get("supporterCountConfirmed") === "on" },
  });
  await audit(user.id, "settings.update", "SiteSettings", "1");
  revalidatePath("/", "layout");
  return { ok: true, message: "Settings saved. The public site is updated.", values };
}

// ───────────── Staff users ─────────────
const ROLE = z.enum(["SUPER_ADMIN", "CLUB_ADMIN", "TEAM_MANAGER", "CONTENT_EDITOR", "MEMBERSHIP_MANAGER", "FINANCE_MANAGER", "SPONSORSHIP_MANAGER"]);
const userSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email(),
  role: ROLE,
  password: z.string().max(128).optional(),
});

export async function saveUser(id: string | null, _: FormState, fd: FormData): Promise<FormState> {
  const actor = await requirePermission("users.manage");
  const values = echo(fd);
  const parsed = userSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fromZod(parsed.error, values);
  const { name, email, role, password } = parsed.data;
  if (!id && (!password || password.length < 12)) return { ok: false, errors: { password: "Set an initial password of at least 12 characters" }, values };
  if (password && password.length > 0 && password.length < 12) return { ok: false, errors: { password: "At least 12 characters" }, values };
  if (id === actor.id && role !== "SUPER_ADMIN") return { ok: false, errors: { role: "You can't remove your own Super Admin role" }, values };
  const teamIds = fd.getAll("teams").map(String).filter((t) => /^[a-z0-9]+$/i.test(t));
  const existing = await db.user.findUnique({ where: { email } });
  if (existing && existing.id !== id) return { ok: false, errors: { email: "This email is already used" }, values };
  const data = {
    name,
    email,
    role,
    isActive: id ? fd.get("isActive") === "on" : true,
    managedTeams: { set: role === "TEAM_MANAGER" ? teamIds.map((t) => ({ id: t })) : [] },
    ...(password ? { passwordHash: await hashPassword(password) } : {}),
  };
  const saved = id
    ? await db.user.update({ where: { id }, data })
    : await db.user.create({ data: { ...data, passwordHash: data.passwordHash!, managedTeams: { connect: role === "TEAM_MANAGER" ? teamIds.map((t) => ({ id: t })) : [] } } });
  if (id && (password || fd.get("isActive") !== "on")) await db.session.deleteMany({ where: { userId: id } });
  await audit(actor.id, id ? "user.update" : "user.create", "User", saved.id, { role });
  if (!id) redirect(`/admin/users/${saved.id}?msg=${encodeURIComponent("Staff account created.")}`);
  return { ok: true, message: "Saved.", values };
}

/** Membership staff can set a temporary password for a member who lost access (no email reset yet). */
export async function resetMemberPassword(membershipId: string, fd: FormData) {
  const actor = await requirePermission("members.manage");
  const pw = String(fd.get("password") ?? "");
  if (pw.length < 10) back(`/admin/members/${membershipId}`, "Temporary password must be at least 10 characters.");
  const m = await db.membership.findUnique({ where: { id: membershipId }, select: { userId: true } });
  if (!m) return;
  await db.user.update({ where: { id: m.userId }, data: { passwordHash: await hashPassword(pw) } });
  await db.session.deleteMany({ where: { userId: m.userId } });
  await audit(actor.id, "member.password-reset", "User", m.userId);
  back(`/admin/members/${membershipId}`, "Temporary password set. Share it with the member privately.");
}

// ───────────── Notifications ─────────────
export async function markNotificationsRead() {
  const user = await requireStaff();
  await db.notification.updateMany({ where: { userId: user.id, readAt: null }, data: { readAt: new Date() } });
  revalidatePath("/admin", "layout");
}

export async function bulkMembershipStatus(fd: FormData) {
  // Expire memberships past their date (housekeeping button on the members screen).
  const user = await requirePermission("members.manage");
  const due = await db.membership.findMany({ where: { status: "ACTIVE", expiresAt: { lt: new Date() } }, select: { id: true } });
  for (const m of due) await db.$transaction((tx) => transition(tx, m.id, "EXPIRED" as MembershipStatus, user.id, "Expired automatically"));
  await audit(user.id, "membership.expire-due", "Membership", undefined, { count: due.length });
  const to = String(fd.get("back") ?? "");
  back(to.startsWith("/admin/members") ? to : "/admin/members", `${due.length} membership(s) marked expired.`);
}
