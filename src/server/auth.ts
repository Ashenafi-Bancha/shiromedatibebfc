import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { cache } from "react";
import { db } from "./db";
import { can, isStaffRole, type Permission, type Role } from "@/lib/permissions";

const COOKIE = "stfc_session";
const SESSION_DAYS = 14;

const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");

export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, 12);
}
let _dummy: Promise<string> | null = null;
/** A real hash to compare against when the email is unknown, so timing doesn't reveal which emails exist. */
export function dummyHash() {
  return (_dummy ??= bcrypt.hash("not-a-real-password", 12));
}
export async function verifyPassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash);
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5);
  const ua = (await headers()).get("user-agent")?.slice(0, 200) ?? null;
  // Housekeeping: drop expired sessions so the table doesn't grow forever.
  await db.session.deleteMany({ where: { expiresAt: { lt: new Date() } } }).catch(() => {});
  await db.session.create({ data: { tokenHash: hashToken(token), userId, expiresAt, userAgent: ua } });
  await db.user.update({ where: { id: userId }, data: { lastLoginAt: new Date() } });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: hashToken(token) } }).catch(() => {});
  jar.delete(COOKIE);
}

export type SessionUser = { id: string; email: string; name: string; role: Role };

export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const s = await db.session.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { user: { select: { id: true, email: true, name: true, role: true, isActive: true } } },
    });
    if (!s || s.expiresAt < new Date() || !s.user.isActive) return null;
    return { id: s.user.id, email: s.user.email, name: s.user.name, role: s.user.role as Role };
  } catch {
    return null;
  }
});

/** Any signed-in staff member (non-member role). Redirects to the admin login otherwise. */
export async function requireStaff() {
  const u = await getCurrentUser();
  if (!u || !isStaffRole(u.role)) redirect("/admin/login");
  return u;
}

/** Server-side permission gate. Call it in every admin page and server action. */
export async function requirePermission(perm: Permission) {
  const u = await requireStaff();
  if (!can(u.role, perm)) redirect("/admin?denied=1");
  return u;
}

export async function requireMember() {
  const u = await getCurrentUser();
  if (!u) redirect("/account/login");
  return u;
}
