import type { Metadata } from "next";
import Image from "next/image";
import { ShieldCheck, ShieldX } from "lucide-react";
import { db, safe } from "@/server/db";
import { rateLimit } from "@/server/rate-limit";
import { Container } from "@/components/ui/primitives";
import { STATUS_LABEL } from "@/server/membership";
import { formatDate } from "@/lib/site";
import { getT } from "@/i18n/server";

export const metadata: Metadata = { title: "Membership verification", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function VerifyPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const { t, lang } = await getT();
  const allowed = await safe(() => rateLimit("verify", 60, 600), true);
  const valid = /^[A-Za-z0-9_-]{16,64}$/.test(token);
  // Only safe fields are selected. Phone, email, address and photo never leave the server here.
  const m = allowed && valid
    ? await safe(() => db.membership.findUnique({ where: { verifyToken: token }, select: { memberNumber: true, fullName: true, showNameOnVerify: true, status: true, expiresAt: true, approvedAt: true, level: { select: { name: true, color: true } } } }), null)
    : null;
  const expired = m?.expiresAt ? m.expiresAt < new Date() : false;
  const isValid = m?.status === "ACTIVE" && !expired;

  return (
    <section className="grain relative flex min-h-[100svh] items-center bg-ink py-32 text-chalk">
      <Container className="max-w-xl">
        <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-white/10 bg-ink-2 p-8 text-center">
          <div className="tibeb-border absolute inset-x-0 top-0" aria-hidden />
          <Image src="/images/crest.webp" alt={t("Shiromeda Tibeb FC")} width={72} height={72} className="mx-auto" />
          {!allowed ? (
            <p className="mt-6">{t("Too many checks from your connection. Try again in a few minutes.")}</p>
          ) : !m ? (
            <>
              <ShieldX className="mx-auto mt-6 h-14 w-14 text-danger" aria-hidden />
              <h1 className="display mt-4 text-4xl">{t("Not recognised")}</h1>
              <p className="mt-3 text-chalk/70">{t("This code does not match a Shiromeda Tibeb FC membership.")}</p>
            </>
          ) : (
            <>
              {isValid ? <ShieldCheck className="mx-auto mt-6 h-14 w-14 text-green" aria-hidden /> : <ShieldX className="mx-auto mt-6 h-14 w-14 text-danger" aria-hidden />}
              <h1 className="display mt-4 text-5xl">{isValid ? t("Valid member") : t("Not currently valid")}</h1>
              <dl className="mt-8 grid gap-4 text-left sm:grid-cols-2">
                <div><dt className="eyebrow text-chalk/50">{t("Member no.")}</dt><dd className="mt-1 font-mono">{m.memberNumber}</dd></div>
                <div><dt className="eyebrow text-chalk/50">{t("Level")}</dt><dd className="mt-1" style={{ color: m.level.color }}>{t(m.level.name)}</dd></div>
                {m.showNameOnVerify && <div className="col-span-2"><dt className="eyebrow text-chalk/50">{t("Name")}</dt><dd className="display mt-1 text-3xl">{m.fullName}</dd></div>}
                <div><dt className="eyebrow text-chalk/50">{t("Status")}</dt><dd className="mt-1">{t(expired ? "Expired" : STATUS_LABEL[m.status])}</dd></div>
                <div><dt className="eyebrow text-chalk/50">{t("Valid until")}</dt><dd className="mt-1">{m.expiresAt ? formatDate(m.expiresAt, undefined, lang) : "—"}</dd></div>
              </dl>
            </>
          )}
          <p className="mt-8 text-xs text-chalk/40">{t("Checked {date}", { date: formatDate(new Date(), { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }, lang) })}</p>
        </div>
      </Container>
    </section>
  );
}
