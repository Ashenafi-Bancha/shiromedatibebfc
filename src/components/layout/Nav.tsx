"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import { NAV, NAV_SECONDARY, EASE } from "@/lib/site";
import { ButtonLink } from "@/components/ui/Button";

export function Nav() {
  const pathname = usePathname();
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
        Skip to content
      </a>
      <header
        className={clsx(
          "fixed inset-x-0 top-0 z-[110] transition-[transform,background-color,backdrop-filter,border-color] duration-700 ease-[var(--ease-out)]",
          hidden && !open ? "-translate-y-full" : "translate-y-0",
          scrolled && !open ? "border-b border-white/10 bg-ink/65 backdrop-blur-xl" : "border-b border-transparent",
        )}
      >
        <nav aria-label="Main" className="mx-auto flex h-[72px] max-w-[1800px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
          <Link href="/" className="relative z-[130] flex items-center gap-3" aria-label="Shiromeda Tibeb FC home">
            <Image src="/images/crest.webp" alt="" width={44} height={44} priority className="h-10 w-10 sm:h-11 sm:w-11" />
            <span className="display hidden text-[1.35rem] leading-none tracking-[0.04em] text-chalk sm:block">
              Shiromeda <span className="text-yellow">Tibeb</span>
            </span>
          </Link>

          <ul className="hidden items-center gap-7 xl:flex">
            {NAV.map((l) => {
              const active = pathname === l.href || pathname.startsWith(l.href + "/");
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={clsx("link-underline py-1 text-[0.82rem] font-medium uppercase tracking-[0.12em]", active ? "text-yellow" : "text-chalk/80 hover:text-chalk")}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="relative z-[130] flex items-center gap-3">
            <Link href="/account" className="link-underline hidden text-[0.78rem] uppercase tracking-[0.14em] text-chalk/70 hover:text-chalk md:block">
              Member login
            </Link>
            <ButtonLink href="/membership" className="hidden !px-5 !py-2.5 sm:inline-flex">
              Join the club
            </ButtonLink>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="flex h-11 w-11 flex-col items-center justify-center gap-[6px] rounded-full border border-white/20 xl:hidden"
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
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
            aria-label="Site menu"
            className="fixed inset-0 z-[105] overflow-y-auto bg-ink"
            initial={{ clipPath: "circle(0% at calc(100% - 44px) 36px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 44px) 36px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 44px) 36px)" }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <div className="tibeb-field pointer-events-none absolute inset-0 text-white/[0.035]" />
            <div className="relative flex min-h-full flex-col justify-between px-5 pb-10 pt-28 sm:px-10">
              <ul className="space-y-1">
                {[{ href: "/", label: "Home" }, ...NAV].map((l, i) => (
                  <motion.li
                    key={l.href}
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.15 + i * 0.05, duration: 0.7, ease: EASE }}
                  >
                    <Link href={l.href} className="display block py-1 text-[clamp(2.6rem,11vw,5rem)] text-chalk transition-colors hover:text-yellow">
                      {l.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-10 grid gap-8 border-t border-white/10 pt-8 sm:grid-cols-2">
                <ul className="grid grid-cols-2 gap-3">
                  {NAV_SECONDARY.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-sm uppercase tracking-[0.14em] text-chalk/70 hover:text-chalk">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/account" className="text-sm uppercase tracking-[0.14em] text-chalk/70 hover:text-chalk">
                      Member login
                    </Link>
                  </li>
                </ul>
                <div className="flex flex-wrap gap-3 sm:justify-end">
                  <ButtonLink href="/membership" magnetic={false}>
                    Join the community
                  </ButtonLink>
                  <ButtonLink href="/support" variant="outline" magnetic={false}>
                    Support the club
                  </ButtonLink>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
