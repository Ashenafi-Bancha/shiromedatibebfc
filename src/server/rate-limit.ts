import "server-only";
import { headers } from "next/headers";
import { db } from "./db";

/**
 * The visitor's IP as seen by the hosting proxy. X-Real-IP is set by the proxy itself; otherwise the
 * LAST X-Forwarded-For entry is the one the proxy added. The first entry is whatever the browser
 * sent, so trusting it would let anyone dodge the rate limits by inventing a new address each time.
 */
export async function clientIp() {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
  return h.get("x-real-ip")?.trim() || forwarded[forwarded.length - 1] || "local";
}

/** Fixed-window rate limit stored in Postgres, so it holds across serverless instances. */
export async function rateLimit(bucket: string, limit: number, windowSec: number) {
  const key = `${bucket}:${await clientIp()}`;
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowSec * 1000);
  const row = await db.rateLimit.findUnique({ where: { key } });
  if (!row || row.resetAt < now) {
    await db.rateLimit.upsert({ where: { key }, create: { key, count: 1, resetAt }, update: { count: 1, resetAt } });
    return true;
  }
  if (row.count >= limit) return false;
  await db.rateLimit.update({ where: { key }, data: { count: { increment: 1 } } });
  return true;
}
