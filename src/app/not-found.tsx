import Image from "next/image";
import Link from "next/link";
import { getT } from "@/i18n/server";

export const metadata = { title: "Page not found", robots: { index: false } };

export default async function NotFound() {
  const { t } = await getT();
  return (
    <main className="grain relative grid min-h-[100svh] place-items-center overflow-hidden bg-ink px-5 text-center text-chalk">
      <div className="tibeb-field pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden />
      <div className="relative">
        <Image src="/images/crest.webp" alt={t("Shiromeda Tibeb FC")} width={72} height={72} className="mx-auto" />
        <p className="display mt-8 text-[clamp(4.5rem,22vw,16rem)] leading-[0.8] text-yellow">404</p>
        <h1 className="display mt-4 text-3xl sm:text-4xl">{t("Off target.")}</h1>
        <p className="mx-auto mt-3 max-w-md text-chalk/65">{t("This page doesn't exist or has moved. Head back to the pitch.")}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="rounded-full bg-yellow px-6 py-3 text-sm font-semibold uppercase tracking-[0.08em] text-ink transition-colors hover:bg-chalk">{t("Home")}</Link>
          <Link href="/matches" className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold uppercase tracking-[0.08em] transition-colors hover:border-white/50">{t("Match centre")}</Link>
          <Link href="/contact" className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold uppercase tracking-[0.08em] transition-colors hover:border-white/50">{t("Contact")}</Link>
        </div>
      </div>
    </main>
  );
}
