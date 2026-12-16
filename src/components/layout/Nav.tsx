"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import { NAV, NAV_SECONDARY, EASE, isActive } from "@/lib/site";
import { ButtonLink } from "@/components/ui/Button";
import { useT } from "@/i18n/client";
import { LangSwitch } from "./LangSwitch";

export function Nav() {
  const pathname = usePathname();
  const t = useT();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > 240 && y > last + 2);
      if (y < last - 2) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (open) window.__lenis?.stop();
    else window.__lenis?.start();
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[400] focus:rounded focus:bg-yellow focus:px-4 focus:py-2 focus:text-ink">
        {t("Skip to content")}
      </a>
      <header
        className={clsx(
          "fixed inset-x-0 top-0 z-[110] transition-[transform,background-color,backdrop-filter,border-color] duration-700 ease-[var(--ease-out)]",
          hidden && !open ? "-translate-y-full" : "translate-y-0",
          scrolled && !open ? "border-b border-white/10 bg-ink/65 backdrop-blur-xl" : "border-b border-transparent",
        )}
      >
        <nav aria-label="Main" className="mx-auto flex h-[72px] max-w-[1800px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
          <Link href="/" className="relative z-[130] flex shrink-0 items-center gap-3" aria-label={t("Shiromeda Tibeb FC home")}>
            <Image src="/images/crest.webp" alt="" width={44} height={44} priority className="h-10 w-10 sm:h-11 sm:w-11" />
            <span className="display hidden whitespace-nowrap text-[1.35rem] leading-none tracking-[0.04em] text-chalk sm:block xl:hidden 2xl:block">
              Shiromeda <span className="text-yellow">Tibeb</span> <span className="text-sky">FC</span>
            </span>
          </Link>

          <ul className="hidden min-w-0 items-center gap-5 xl:flex min-[1680px]:gap-7">
            {NAV.map((l) => {
              const active = isActive(l.href, pathname);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={clsx("link-underline whitespace-nowrap py-1 text-[0.78rem] font-medium uppercase tracking-[0.1em] min-[1680px]:text-[0.82rem] min-[1680px]:tracking-[0.12em]", active ? "text-yellow" : "text-chalk/80 hover:text-chalk")}
                  >
                    {t(l.label)}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="relative z-[130] flex shrink-0 items-center gap-2 sm:gap-3">
            <Link href="/account" className="link-underline hidden whitespace-nowrap text-[0.78rem] uppercase tracking-[0.14em] text-chalk/70 hover:text-chalk md:block xl:hidden 2xl:block">
              {t("Member login")}
            </Link>
            <LangSwitch />
            <ButtonLink href="/membership" className="hidden whitespace-nowrap !px-5 !py-2.5 sm:inline-flex">
              {t("Join the club")}
            </ButtonLink>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="flex h-11 w-11 flex-col items-center justify-center gap-[6px] rounded-full border border-white/20 xl:hidden"
            >
              <span className="sr-only">{open ? t("Close menu") : t("Open menu")}</span>
              <span className={clsx("h-[2px] w-5 bg-chalk transition-transform duration-500 ease-[var(--ease-out)]", open && "translate-y-[4px] rotate-45")} />
              <span className={clsx("h-[2px] w-5 bg-chalk transition-transform duration-500 ease-[var(--ease-out)]", open && "-translate-y-[4px] -rotate-45")} />
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={t("Site menu")}
            className="fixed inset-0 z-[105] overflow-y-auto bg-ink"
            initial={{ clipPath: "circle(0% at calc(100% - 44px) 36px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 44px) 36px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 44px) 36px)" }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <div className="tibeb-field pointer-events-none absolute inset-0 text-white/[0.035]" />
            <div className="relative mx-auto flex min-h-full max-w-xl flex-col px-5 pb-8 pt-24 sm:px-8">
              <p className="eyebrow mb-2 text-[0.68rem] text-chalk/40">{t("Menu")}</p>
              <ul className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {NAV.map((l, i) => {
                  const active = isActive(l.href, pathname);
                  return (
                    <motion.li
                      key={l.href}
                      initial={{ y: 14, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.12 + i * 0.035, duration: 0.5, ease: EASE }}
                    >
                      <Link
                        href={l.href}
                        aria-current={active ? "page" : undefined}
                        className={clsx(
                          "flex items-center justify-between gap-3 py-3 text-base font-medium transition-colors",
                          active ? "text-yellow" : "text-chalk/90 hover:text-yellow",
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <span className={clsx("h-1.5 w-1.5 rotate-45", active ? "bg-yellow" : "bg-white/20")} aria-hidden />
                          {t(l.label)}
                        </span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-40" aria-hidden>
                          <path d="M9 6l6 6-6 6" />
                        </svg>
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>

              <p className="eyebrow mb-2 mt-7 text-[0.68rem] text-chalk/40">{t("More")}</p>
              <ul className="grid gap-x-6 sm:grid-cols-2">
                {[...NAV_SECONDARY, { href: "/account", label: "Member login" }].map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="block py-2 text-[0.9rem] text-chalk/65 transition-colors hover:text-chalk">
                      {t(l.label)}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-auto grid gap-3 pt-8 sm:grid-cols-2">
                <ButtonLink href="/membership" magnetic={false} className="w-full justify-center !py-3 text-sm">
                  {t("Join the community")}
                </ButtonLink>
                <ButtonLink href="/support" variant="outline" magnetic={false} className="w-full justify-center !py-3 text-sm text-chalk">
                  {t("Support the club")}
                </ButtonLink>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
