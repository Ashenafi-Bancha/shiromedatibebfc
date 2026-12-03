import { NextResponse } from "next/server";
import { db } from "@/server/db";
import { getCurrentUser } from "@/server/auth";
import { cardSvg } from "@/server/card";

/** The signed-in member's own card. ?download=1 forces a file download. */
export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });
  const m = await db.membership.findUnique({ where: { userId: user.id }, include: { level: true } });
  if (!m || !m.memberNumber || !m.verifyToken || !["ACTIVE", "RENEWAL_PENDING", "EXPIRED", "SUSPENDED"].includes(m.status)) {
    return new NextResponse("No card issued", { status: 404 });
  }
  const svg = await cardSvg({ ...m, memberNumber: m.memberNumber, verifyToken: m.verifyToken, levelName: m.level.name, levelColor: m.level.color });
  const download = new URL(req.url).searchParams.get("download") === "1";
  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Content-Security-Policy": "default-src 'none'; img-src data:; style-src 'unsafe-inline'",
      ...(download ? { "Content-Disposition": `attachment; filename="${m.memberNumber}.svg"` } : {}),
    },
  });
}
