"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Bell, ExternalLink, LogOut, Menu, Search, X } from "lucide-react";
import clsx from "clsx";
import { logout } from "@/server/actions/account";

type Group = { group: string; items: { href: string; label: string }[] };
type Note = { id: string; title: string; body: string | null; href: string | null; createdAt: string; readAt: string | null };

export function AdminShell({ user, groups, notifications, children }: { user: { name: string; email: string; role: string }; groups: Group[]; notifications: Note[]; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [bell, setBell] = useState(false);
  const [q, setQ] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape") setBell(false);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const all = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const matches = q ? all.filter((i) => i.label.toLowerCase().includes(q.toLowerCase())).slice(0, 6) : [];
  const unread = notifications.filter((n) => !n.readAt).length;
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const sidebar = (
    <nav aria-label="Admin" className="space-y-6 text-sm">
      {groups.map((g) => (
        <div key={g.group}>
          <p className="eyebrow mb-2 px-3 text-chalk/40">{g.group}</p>
          <ul className="space-y-0.5">
            {g.items.map((i) => (
              <li key={i.href}>
                <Link href={i.href} aria-current={isActive(i.href) ? "page" : undefined} className={clsx("block rounded px-3 py-2 transition-colors", isActive(i.href) ? "bg-yellow font-semibold text-ink" : "text-chalk/75 hover:bg-white/5 hover:text-chalk")}>
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-[100svh] bg-[#0b100d] text-chalk">
      <a href="#admin-main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-yellow focus:px-3 focus:py-2 focus:text-ink">Skip to content</a>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/10 bg-ink lg:flex">
        <Link href="/admin" className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
          <Image src="/images/crest.webp" alt="" width={36} height={36} />
          <span className="display text-xl leading-none">Shiromeda<br /><span className="text-yellow">Admin</span></span>
        </Link>
        <div className="no-scrollbar flex-1 overflow-y-auto px-3 py-5">{sidebar}</div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} aria-label="Close menu" />
          <div className="absolute inset-y-0 left-0 w-[82%] max-w-xs overflow-y-auto bg-ink px-3 py-5">
            <button onClick={() => setOpen(false)} className="mb-4 ml-auto grid h-10 w-10 place-items-center rounded-full border border-white/15" aria-label="Close menu"><X className="h-4 w-4" /></button>
            {sidebar}
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-white/10 bg-ink/80 px-4 backdrop-blur-xl sm:px-6">
          <button onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-full border border-white/15 lg:hidden" aria-label="Open menu"><Menu className="h-4 w-4" /></button>
          <div className="relative max-w-md flex-1">
            <label htmlFor="admin-search" className="sr-only">Search admin</label>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-chalk/40" aria-hidden />
            <input
              id="admin-search"
              ref={searchRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && q.trim()) {
                  router.push(matches[0] ? matches[0].href : `/admin/members?q=${encodeURIComponent(q.trim())}`);
                  setQ("");
                }
              }}
              placeholder="Search or jump to…"
              title="Shortcut: Ctrl K"
              className="w-full rounded-full border border-white/10 bg-white/5 py-2 pl-9 pr-3 text-sm outline-none focus:border-sky"
            />
            {q && (
              <ul className="absolute inset-x-0 top-full mt-2 overflow-hidden rounded border border-white/10 bg-ink-2 text-sm shadow-2xl">
                {matches.map((m) => (
                  <li key={m.href}><Link href={m.href} onClick={() => setQ("")} className="block px-4 py-2 hover:bg-white/5">{m.label}</Link></li>
                ))}
                <li><Link href={`/admin/members?q=${encodeURIComponent(q)}`} onClick={() => setQ("")} className="block px-4 py-2 text-sky hover:bg-white/5">Search members for “{q}”</Link></li>
              </ul>
            )}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/" target="_blank" className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-xs text-chalk/60 hover:text-chalk sm:flex"><ExternalLink className="h-3.5 w-3.5" aria-hidden /> View site</Link>
            <div className="relative">
              <button onClick={() => setBell((v) => !v)} aria-expanded={bell} className="relative grid h-10 w-10 place-items-center rounded-full border border-white/15" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}>
                <Bell className="h-4 w-4" />
                {unread > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-yellow px-1 text-[10px] font-bold text-ink">{unread}</span>}
              </button>
              {bell && (
                <div className="absolute right-0 top-12 w-80 overflow-hidden rounded border border-white/10 bg-ink-2 shadow-2xl">
                  <p className="eyebrow border-b border-white/10 px-4 py-3 text-chalk/60">Notifications</p>
                  {notifications.length ? (
                    <ul className="max-h-96 divide-y divide-white/5 overflow-y-auto text-sm">
                      {notifications.map((n) => (
                        <li key={n.id}>
                          <Link href={n.href ?? "/admin"} onClick={() => setBell(false)} className="block px-4 py-3 hover:bg-white/5">
                            <p className={clsx(!n.readAt && "font-semibold")}>{n.title}</p>
                            {n.body && <p className="text-xs text-chalk/55">{n.body}</p>}
                            <p className="mt-1 text-[11px] text-chalk/40">{new Date(n.createdAt).toLocaleString("en-GB", { timeZone: "Africa/Addis_Ababa" })}</p>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="px-4 py-6 text-sm text-chalk/50">You&apos;re all caught up.</p>}
                </div>
              )}
            </div>
            <div className="hidden text-right sm:block">
              <p className="text-sm leading-tight">{user.name}</p>
              <p className="text-[11px] text-chalk/50">{user.role}</p>
            </div>
            <form action={logout}><button className="grid h-10 w-10 place-items-center rounded-full border border-white/15" aria-label="Sign out" title="Sign out"><LogOut className="h-4 w-4" /></button></form>
          </div>
        </header>
        <main id="admin-main" className="px-4 py-8 sm:px-6 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
