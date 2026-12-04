import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { LoginForm } from "@/components/sections/LoginForm";
import { getT } from "@/i18n/server";

export const metadata: Metadata = { title: "Member sign-in", robots: { index: false } };

export default async function MemberLogin() {
  if (await getCurrentUser()) redirect("/account");
  const { t } = await getT();
  return (
    <section className="grain relative grid min-h-[100svh] place-items-center overflow-hidden bg-ink px-4 py-32 text-chalk">
      <div className="pointer-events-none absolute -right-40 top-0 h-[60vh] w-[60vh] rounded-full bg-sky/20 blur-[140px]" aria-hidden />
      <div className="relative z-[2] w-full max-w-md rounded-[var(--radius-card)] border border-white/10 bg-ink-2/80 p-8 backdrop-blur-xl">
        <Image src="/images/crest.webp" alt="" width={56} height={56} />
        <h1 className="display mt-6 text-5xl">{t("Member sign-in")}</h1>
        <p className="mt-2 text-sm text-chalk/60">{t("Your membership, payments and digital ID.")}</p>
        <div className="mt-8"><LoginForm area="member" /></div>
        <p className="mt-6 text-sm text-chalk/60">
          {t("Not a member yet?")} <Link href="/membership/register" className="link-underline text-yellow">{t("Register")}</Link>
        </p>
        <p className="mt-2 text-xs text-chalk/40">{t("Forgot your password? Contact the club and membership staff will help you reset it.")} {/* TODO: self-service reset once SMTP is configured */}</p>
      </div>
    </section>
  );
}
