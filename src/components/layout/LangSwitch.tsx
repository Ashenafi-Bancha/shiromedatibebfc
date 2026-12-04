"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import clsx from "clsx";
import { LANG_COOKIE, type Lang } from "@/i18n";
import { useLang } from "@/i18n/client";

const OPTIONS: { value: Lang; label: string; title: string }[] = [
  { value: "en", label: "EN", title: "English" },
  { value: "am", label: "አማ", title: "አማርኛ" },
];

/** English / Amharic switch. The choice is kept in a cookie for a year. */
export function LangSwitch({ className }: { className?: string }) {
  const lang = useLang();
  const router = useRouter();
  const [pending, start] = useTransition();
  const choose = (v: Lang) => {
    if (v === lang) return;
    document.cookie = `${LANG_COOKIE}=${v}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = v;
    start(() => router.refresh());
  };
  return (
    <div role="group" aria-label="Language · ቋንቋ" className={clsx("flex items-center rounded-full border border-white/20 p-0.5", pending && "opacity-60", className)}>
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          lang={o.value}
          title={o.title}
          aria-pressed={lang === o.value}
          onClick={() => choose(o.value)}
          className={clsx(
            "min-w-[2.4rem] rounded-full px-2.5 py-1.5 text-xs font-semibold transition-colors",
            o.value === "am" ? "ethiopic" : "tracking-[0.08em]",
            lang === o.value ? "bg-yellow text-ink" : "text-chalk/70 hover:text-chalk",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
