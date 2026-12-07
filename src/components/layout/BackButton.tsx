"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { ArrowLeft } from "lucide-react";
import { useT } from "@/i18n/client";

// Counts page changes inside the site, so "Back" only uses the browser history
// when the previous page was one of ours (not Google, a shared link or a fresh tab).
let visits = 0;

// Pages whose "one level up" has no page of its own, or would send the visitor straight back.
const PARENT_OVERRIDES: [RegExp, string][] = [
  [/^\/venues\//, "/matches"],
  [/^\/account\/login$/, "/"],
  [/^\/verify\/.+/, "/"],
];

/** One level up: /teams/u10 → /teams, /about → /. */
function parentOf(pathname: string) {
  const override = PARENT_OVERRIDES.find(([re]) => re.test(pathname));
  if (override) return override[1];
  const parts = pathname.split("/").filter(Boolean);
  return parts.length > 1 ? `/${parts.slice(0, -1).join("/")}` : "/";
}

/** A "Back" pill under the header on every page except the home page. */
export function BackButton() {
  const pathname = usePathname();
  const router = useRouter();
  const t = useT();
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (last.current !== pathname) {
      visits += 1;
      last.current = pathname;
    }
  }, [pathname]);

  if (pathname === "/") return null;

  const goBack = () => {
    if (visits > 1 && window.history.length > 1) router.back();
    else router.push(parentOf(pathname));
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 top-[84px] z-[60]">
      <div className="mx-auto max-w-[1800px] px-4 sm:px-6 lg:px-10">
        <button
          type="button"
          onClick={goBack}
          aria-label={t("Go back to the previous page")}
          data-cursor={t("Back")}
          className="group pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-ink/55 py-2 pl-3 pr-4 text-[0.78rem] font-medium uppercase tracking-[0.12em] text-chalk/85 backdrop-blur-md transition-colors duration-300 hover:border-yellow hover:bg-yellow hover:text-ink focus-visible:border-yellow"
        >
          <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" aria-hidden />
          {t("Back")}
        </button>
      </div>
    </div>
  );
}
