"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/server/db";
import { rateLimit } from "@/server/rate-limit";
import { audit, notify } from "@/server/audit";
import { createSession, destroySession, dummyHash, getCurrentUser, hashPassword, requireMember, verifyPassword } from "@/server/auth";
import { saveUpload, UploadError } from "@/server/storage";
import { transition, TransitionError } from "@/server/membership";
import { echo, fromZod, type FormState } from "@/lib/form";
import { isStaffRole, type Role } from "@/lib/permissions";

const password = z.string().min(10, "Use at least 10 characters").max(128).regex(/[A-Za-z]/, "Include a letter").regex(/\d/, "Include a number");

// ───────────── Sign in / out ─────────────
const loginSchema = z.object({ email: z.string().trim().toLowerCase().email("Enter your email"), password: z.string().min(1, "Enter your password").max(128) });

async function login(fd: FormData, area: "member" | "admin"): Promise<FormState> {
  const values = echo(fd);
  const parsed = loginSchema.safeParse({ email: fd.get("email"), password: fd.get("password") });
  if (!parsed.success) return fromZod(parsed.error, values);
  if (!(await rateLimit(`login:${area}`, 8, 600))) return { ok: false, message: "Too many sign-in attempts. Wait 10 minutes and try again.", values };
  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  // Always run a hash comparison to keep timing similar for unknown emails.
  const ok = await verifyPassword(parsed.data.password, user?.passwordHash ?? (await dummyHash()));
  if (!user || !ok || !user.isActive) return { ok: false, message: "That email and password don't match an account.", values };
  if (area === "admin" && !isStaffRole(user.role as Role)) return { ok: false, message: "This account does not have staff access.", values };
  await createSession(user.id);
  if (area === "admin") await audit(user.id, "auth.login", "User", user.id);
  redirect(area === "admin" ? "/admin" : "/account");
}

export async function memberLogin(_: FormState, fd: FormData) {
  return login(fd, "member");
}
export async function adminLogin(_: FormState, fd: FormData) {
  return login(fd, "admin");
}

export async function logout() {
  await destroySession();
  redirect("/");
}

// ───────────── Membership registration ─────────────
const registerSchema = z
  .object({
    fullName: z.string().trim().min(3, "Enter your full name").max(120),
    email: z.string().trim().toLowerCase().email("Enter a valid email address").max(160),
    phone: z.string().trim().regex(/^[+\d][\d\s-]{6,19}$/, "Enter a valid phone number"),
    city: z.string().trim().min(2, "Enter your city or area").max(80),
    address: z.string().trim().max(200).optional().transform((v) => v || null),
    gender: z.enum(["", "female", "male", "prefer-not"]).optional().transform((v) => v || null),
    dateOfBirth: z.string().optional().transform((v) => (v ? new Date(v) : null)).refine((d) => !d || (!isNaN(+d) && d < new Date()), "Enter a valid date"),
    emergencyContact: z.string().trim().max(120).optional().transform((v) => v || null),
    notes: z.string().trim().max(500).optional().transform((v) => v || null),
    levelId: z.string().min(1, "Choose a membership level"),
    password,
    confirm: z.string(),
    terms: z.literal("on", { errorMap: () => ({ message: "You need to accept the membership terms" }) }),
    privacy: z.literal("on", { errorMap: () => ({ message: "You need to accept the privacy notice" }) }),
    showName: z.string().optional(),
  })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Passwords don't match" });

export async function registerMember(_: FormState, fd: FormData): Promise<FormState> {
  if (fd.get("$website")) return { ok: true };
  const values = echo(fd);
  const raw = Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string"));
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) return fromZod(parsed.error, values);
  const d = parsed.data;
  if (!(await rateLimit("register", 5, 3600))) return { ok: false, message: "Too many registrations from this connection. Try again later.", values };

  const level = await db.membershipLevel.findFirst({ where: { id: d.levelId, active: true } });
  if (!level) return { ok: false, errors: { levelId: "Choose an available membership level" }, values };
  if (await db.user.findUnique({ where: { email: d.email } })) {
    return { ok: false, errors: { email: "An account already uses this email. Sign in instead." }, values };
  }

  let photoKey: string | null = null;
  const photo = fd.get("photo");
  if (photo instanceof File && photo.size > 0) {
    try {
      photoKey = await saveUpload(photo, { visibility: "private", folder: "member-photos", maxBytes: 4 * 1024 * 1024 });
    } catch (e) {
      if (e instanceof UploadError) return { ok: false, errors: { photo: e.message }, values };
      throw e;
    }
  }

  const now = new Date();
  const user = await db.user.create({
    data: {
      email: d.email,
      name: d.fullName,
      role: "MEMBER",
      passwordHash: await hashPassword(d.password),
      membership: {
        create: {
          levelId: level.id,
          fullName: d.fullName,
          phone: d.phone,
          city: d.city,
          address: d.address,
          gender: d.gender,
          dateOfBirth: d.dateOfBirth,
          emergencyContact: d.emergencyContact,
          notes: d.notes,
          photoKey,
          status: "PENDING_PAYMENT",
          showNameOnVerify: d.showName === "on",
          termsAcceptedAt: now,
          privacyAcceptedAt: now,
        },
      },
    },
  });
  await notify({ permission: "members.view", type: "member.registered", title: "New membership registration", body: level.name, href: "/admin/members?status=PENDING_PAYMENT" });
  await createSession(user.id);
  redirect("/account?welcome=1");
}

// ───────────── Payment submission (member) ─────────────
const paymentSchema = z.object({
  method: z.enum(["bank", "telebirr", "cbe-birr", "cash", "other"], { errorMap: () => ({ message: "Choose how you paid" }) }),
  reference: z.string().trim().min(3, "Enter the transaction reference").max(80),
  amount: z.coerce.number().int().min(1, "Enter the amount you paid"),
});

export async function submitPayment(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireMember();
  const values = echo(fd);
  const parsed = paymentSchema.safeParse(values);
  if (!parsed.success) return fromZod(parsed.error, values);
  if (!(await rateLimit("payment", 6, 3600))) return { ok: false, message: "Too many submissions. Try again later.", values };
  const m = await db.membership.findUnique({ where: { userId: user.id }, include: { level: true } });
  if (!m) return { ok: false, message: "No membership found on your account." };
  const purpose = m.status === "RENEWAL_PENDING" || m.status === "EXPIRED" ? "RENEWAL" : "NEW";
  if (!["PENDING_PAYMENT", "RENEWAL_PENDING", "REJECTED"].includes(m.status)) return { ok: false, message: "There is no payment due on your membership right now." };

  let receiptKey: string | null = null;
  const file = fd.get("receipt");
  if (file instanceof File && file.size > 0) {
    try {
      receiptKey = await saveUpload(file, { visibility: "private", folder: "receipts", allowPdf: true });
    } catch (e) {
      if (e instanceof UploadError) return { ok: false, errors: { receipt: e.message }, values };
      throw e;
    }
  }
  try {
    await db.$transaction(async (tx) => {
      await tx.membershipPayment.create({ data: { membershipId: m.id, amount: parsed.data.amount, method: parsed.data.method, reference: parsed.data.reference, receiptKey, purpose } });
      if (m.status === "REJECTED") await transition(tx, m.id, "PENDING_PAYMENT", user.id, "Member resubmitted");
      if (m.status !== "RENEWAL_PENDING") await transition(tx, m.id, "PAYMENT_SUBMITTED", user.id, "Payment details submitted");
    });
  } catch (e) {
    if (e instanceof TransitionError) return { ok: false, message: e.message };
    throw e;
  }
  await notify({ permission: "payments.verify", type: "payment", title: "Membership payment to verify", href: "/admin/payments" });
  revalidatePath("/account");
  return { ok: true, message: "Payment details received. We'll verify them and update your membership status." };
}

export async function requestRenewal(): Promise<void> {
  const user = await requireMember();
  const m = await db.membership.findUnique({ where: { userId: user.id } });
  if (!m || !["ACTIVE", "EXPIRED"].includes(m.status)) return;
  await db.$transaction((tx) => transition(tx, m.id, "RENEWAL_PENDING", user.id, "Renewal requested by member"));
  await notify({ permission: "members.manage", type: "renewal", title: "Membership renewal requested", href: "/admin/members?status=RENEWAL_PENDING" });
  revalidatePath("/account");
}

// ───────────── Profile updates (approved fields only) ─────────────
const profileSchema = z.object({
  phone: z.string().trim().regex(/^[+\d][\d\s-]{6,19}$/, "Enter a valid phone number"),
  city: z.string().trim().min(2).max(80),
  address: z.string().trim().max(200).optional().transform((v) => v || null),
  emergencyContact: z.string().trim().max(120).optional().transform((v) => v || null),
  showName: z.string().optional(),
});

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireMember();
  const values = echo(fd);
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return fromZod(parsed.error, values);
  const m = await db.membership.findUnique({ where: { userId: user.id } });
  if (!m) return { ok: false, message: "No membership found." };
  let photoKey = m.photoKey;
  const photo = fd.get("photo");
  if (photo instanceof File && photo.size > 0) {
    try {
      photoKey = await saveUpload(photo, { visibility: "private", folder: "member-photos", maxBytes: 4 * 1024 * 1024 });
    } catch (e) {
      if (e instanceof UploadError) return { ok: false, errors: { photo: e.message }, values };
      throw e;
    }
  }
  const { showName, ...rest } = parsed.data;
  await db.membership.update({ where: { id: m.id }, data: { ...rest, photoKey, showNameOnVerify: showName === "on" } });
  revalidatePath("/account");
  return { ok: true, message: "Profile updated." };
}

export async function currentUserRole() {
  return (await getCurrentUser())?.role ?? null;
}
