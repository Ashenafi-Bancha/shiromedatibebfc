"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useT } from "@/i18n/client";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useT();
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <section className="grid min-h-[70svh] place-items-center px-5 pt-28 text-center">
      <div>
        <p className="eyebrow text-yellow">{t("Something went wrong")}</p>
        <h1 className="display mt-4 text-5xl sm:text-6xl">{t("We dropped the ball.")}</h1>
        <p className="mx-auto mt-3 max-w-md text-chalk/65">{t("This page couldn't load. Please try again — if it keeps happening, let the club know.")}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button onClick={reset} className="rounded-full bg-yellow px-6 py-3 text-sm font-semibold uppercase tracking-[0.08em] text-ink hover:bg-chalk">{t("Try again")}</button>
          <Link href="/" className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold uppercase tracking-[0.08em] hover:border-white/50">{t("Home")}</Link>
        </div>
      </div>
    </section>
  );
}
