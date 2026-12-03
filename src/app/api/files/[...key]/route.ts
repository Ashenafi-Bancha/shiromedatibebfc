import { NextResponse } from "next/server";
import { db } from "@/server/db";
import { getCurrentUser } from "@/server/auth";
import { readUpload, UploadError } from "@/server/storage";
import { can } from "@/lib/permissions";

/** Serves uploads. Public files to anyone; private files only to their owner or authorised staff. */
export async function GET(_: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join("/");
  if (key.startsWith("private/")) {
    const user = await getCurrentUser();
    if (!user) return new NextResponse("Not found", { status: 404 });
    const staffOk = can(user.role, "members.view") || can(user.role, "payments.verify") || can(user.role, "donations.verify");
    if (!staffOk) {
      const own = await db.membership.findFirst({
        where: { userId: user.id, OR: [{ photoKey: key }, { payments: { some: { receiptKey: key } } }] },
        select: { id: true },
      });
      if (!own) return new NextResponse("Not found", { status: 404 });
    }
  } else if (!key.startsWith("public/")) {
    return new NextResponse("Not found", { status: 404 });
  }
  try {
    const { data, type } = await readUpload(key);
    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": type,
        "Cache-Control": key.startsWith("public/") ? "public, max-age=31536000, immutable" : "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": type === "application/pdf" ? "inline" : "inline",
      },
    });
  } catch (e) {
    if (e instanceof UploadError || (e as NodeJS.ErrnoException).code === "ENOENT") return new NextResponse("Not found", { status: 404 });
    throw e;
  }
}
