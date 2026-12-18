"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  BadgeCheck,
  Banknote,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  CornerDownLeft,
  ExternalLink,
  FileClock,
  Flag,
  Handshake,
  HeartHandshake,
  History,
  Home,
  Images,
  Inbox,
  LayoutDashboard,
  LayoutTemplate,
  ListOrdered,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  Newspaper,
  Package,
  Search,
  Settings,
  Shield,
  Shirt,
  Sparkles,
  Star,
  Tags,
  Trophy,
  UserCog,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import clsx from "clsx";
import { logout } from "@/server/actions/account";

type Group = { group: string; items: { href: string; label: string }[] };
type Note = { id: string; title: string; body: string | null; href: string | null; createdAt: string; readAt: string | null };

/** One icon per admin page, so the long menu can be scanned at a glance. */
const ICONS: Record<string, LucideIcon> = {
  "/admin": LayoutDashboard,
  "/admin/members": Users,
  "/admin/payments": BadgeCheck,
  "/admin/donations": HeartHandshake,
  "/admin/inquiries": Handshake,
  "/admin/messages": Inbox,
  "/admin/settings": Settings,
  "/admin/users": UserCog,
  "/admin/audit": FileClock,
  "/admin/content/teams": Shield,
  "/admin/content/players": Shirt,
  "/admin/content/player-stats": ListOrdered,
  "/admin/content/player-achievements": Star,
  "/admin/content/player-career": History,
  "/admin/content/stories": Sparkles,
  "/admin/content/staff": UserRound,
  "/admin/content/matches": CalendarDays,
  "/admin/content/match-events": Flag,
  "/admin/content/lineups": ClipboardList,
  "/admin/content/venues": MapPin,
  "/admin/content/competitions": Trophy,
  "/admin/content/achievements": Award,
  "/admin/content/timeline": History,
  "/admin/content/news": Newspaper,
  "/admin/content/news-categories": Tags,
  "/admin/content/galleries": Images,
  "/admin/content/media": Images,
  "/admin/content/levels": BadgeCheck,
  "/admin/content/packages": Package,
  "/admin/content/sponsors": Megaphone,
  "/admin/content/supporters": HeartHandshake,
  "/admin/content/campaigns": Banknote,
  "/admin/content/campaign-updates": BookOpen,
  "/admin/content/homepage": LayoutTemplate,
};
const iconFor = (href: string) => ICONS[href] ?? Home;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");

export function AdminShell({
  user,
  groups,
  notifications,
  badges,
  children,
}: {
  user: { name: string; email: string; role: string };
  groups: Group[];
  notifications: Note[];
  /** Items waiting for action, shown as counts in the menu (keyed by href). */
  badges: Record<string, number>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState<null | "bell" | "user">(null);
  const [palette, setPalette] = useState(false);
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/"));
  const all = useMemo(() => groups.flatMap((g) => g.items.map((i) => ({ ...i, group: g.group }))), [groups]);
  const current = useMemo(() => [...all].sort((a, b) => b.href.length - a.href.length).find((i) => isActive(i.href)), [all, pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  // Groups start closed except the one you're in (and the first), so the menu stays short.
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  useEffect(() => {
    if (current) setOpenGroups((s) => ({ ...s, [current.group]: true }));
  }, [current]);
  const groupOpen = (g: string, i: number) => openGroups[g] ?? i === 0;

  useEffect(() => {
    setOpen(false);
    setPanel(null);
    setPalette(false);
  }, [pathname]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette(true);
      }
      if (e.key === "Escape") {
        setPanel(null);
        setPalette(false);
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  useEffect(() => {
    if (palette) {
      setQ("");
      setCursor(0);
      setTimeout(() => searchRef.current?.focus(), 0);
    }
  }, [palette]);

  const matches = (q ? all.filter((i) => `${i.label} ${i.group}`.toLowerCase().includes(q.toLowerCase())) : all).slice(0, 8);
  const unread = notifications.filter((n) => !n.readAt).length;
  const go = (href: string) => {
    setPalette(false);
    router.push(href);
  };

  const sidebar = (
    <nav aria-label="Admin" className="space-y-1 text-[0.9rem]">
      {groups.map((g, gi) => {
        const single = g.items.length === 1 && g.group === "Dashboard";
        const isOpen = single || groupOpen(g.group, gi);
        const waiting = g.items.reduce((a, i) => a + (badges[i.href] ?? 0), 0);
        return (
          <div key={g.group} className={clsx(!single && "pt-2")}>
            {!single && (
              <button
                type="button"
                onClick={() => setOpenGroups((s) => ({ ...s, [g.group]: !isOpen }))}
                aria-expanded={isOpen}
                className="group flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left font-mono text-[0.68rem] uppercase tracking-[0.18em] text-chalk/45 transition-colors hover:text-chalk/80"
              >
                <span className="flex-1">{g.group}</span>
                {!isOpen && waiting > 0 && <span className="h-1.5 w-1.5 rounded-full bg-yellow" aria-label={`${waiting} waiting`} />}
                <ChevronDown className={clsx("h-3.5 w-3.5 transition-transform duration-300", isOpen ? "rotate-0" : "-rotate-90")} aria-hidden />
              </button>
            )}
            <div className={clsx("grid transition-[grid-template-rows] duration-300 ease-[var(--ease)]", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
              <ul className="space-y-0.5 overflow-hidden">
                {g.items.map((i) => {
                  const Icon = iconFor(i.href);
                  const active = current?.href === i.href;
                  const count = badges[i.href] ?? 0;
                  return (
                    <li key={i.href}>
                      <Link
                        href={i.href}
                        tabIndex={isOpen ? undefined : -1}
                        aria-current={active ? "page" : undefined}
                        className={clsx(
                          "group relative flex items-center gap-3 rounded-lg px-3 py-2 transition-all duration-200",
                          active ? "bg-gradient-to-r from-yellow/[0.16] to-yellow/[0.03] text-chalk" : "text-chalk/65 hover:bg-white/[0.045] hover:text-chalk",
                        )}
                      >
                        {active && <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-yellow" aria-hidden />}
                        <Icon className={clsx("h-[1.05rem] w-[1.05rem] shrink-0 transition-colors", active ? "text-yellow" : "text-chalk/40 group-hover:text-chalk/80")} aria-hidden />
                        <span className="flex-1 truncate">{i.label}</span>
                        {count > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-yellow px-1.5 text-[10px] font-bold text-ink">{count > 99 ? "99+" : count}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        );
      })}
    </nav>
  );

  const brand = (
    <Link href="/admin" className="group flex items-center gap-3 px-5 py-5">
      <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/[0.04] ring-1 ring-white/10 transition group-hover:ring-yellow/50">
        <Image src="/images/crest.webp" alt="" width={34} height={34} />
      </span>
      <span className="min-w-0">
        <span className="display block truncate text-[1.15rem] leading-none tracking-[0.03em]">
          Shiromeda <span className="text-yellow">Tibeb</span> <span className="text-sky">FC</span>
        </span>
        <span className="mt-1.5 block font-mono text-[0.62rem] uppercase tracking-[0.22em] text-chalk/45">Admin dashboard</span>
      </span>
    </Link>
  );

  const userCard = (
    <div className="border-t border-white/[0.07] p-3">
      <div className="flex items-center gap-3 rounded-xl px-2 py-2">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-sky to-green text-xs font-bold text-ink">{initials(user.name)}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{user.name}</span>
          <span className="block truncate text-[11px] text-chalk/45">{user.role}</span>
        </span>
        <form action={logout}>
          <button className="grid h-9 w-9 place-items-center rounded-lg text-chalk/50 transition hover:bg-white/5 hover:text-chalk" aria-label="Sign out" title="Sign out">
            <LogOut className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="admin-ui admin-glow min-h-[100svh] text-chalk">
      <a href="#admin-main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded focus:bg-yellow focus:px-3 focus:py-2 focus:text-ink">
        Skip to content
      </a>

      {/* Sidebar (desktop) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-white/[0.07] bg-[#070a08]/95 backdrop-blur-xl lg:flex">
        <div className="tibeb-border h-[10px] opacity-80" aria-hidden />
        {brand}
        <div className="no-scrollbar flex-1 overflow-y-auto px-3 pb-6">{sidebar}</div>
        {userCard}
      </aside>

      {/* Sidebar (phone) */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)} aria-label="Close menu" />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-xs flex-col bg-[#070a08] shadow-2xl">
            <div className="tibeb-border h-[10px] opacity-80" aria-hidden />
            <div className="flex items-center justify-between pr-3">
              {brand}
              <button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full border border-white/15" aria-label="Close menu">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 pb-6">{sidebar}</div>
            {userCard}
          </div>
        </div>
      )}

      <div className="lg:pl-72">
        {/* Top bar */}
        <header className="sticky top-0 z-20 border-b border-white/[0.07] bg-[#0a0f0c]/75 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-10">
            <button onClick={() => setOpen(true)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 lg:hidden" aria-label="Open menu">
              <Menu className="h-4 w-4" />
            </button>
            <Link href="/admin" className="flex shrink-0 items-center gap-2 lg:hidden">
              <Image src="/images/crest.webp" alt="" width={28} height={28} />
              <span className="display hidden text-base leading-none sm:block">Shiromeda <span className="text-yellow">Admin</span></span>
            </Link>

            {/* Where am I */}
            <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-2 text-sm lg:flex">
              <Link href="/admin" className="shrink-0 text-chalk/45 transition hover:text-chalk">Shiromeda Tibeb FC · Admin</Link>
              {current && current.href !== "/admin" && (
                <>
                  <span className="text-chalk/25">/</span>
                  <span className="shrink-0 text-chalk/45">{current.group}</span>
                  <span className="text-chalk/25">/</span>
                  <Link href={current.href} className="truncate font-medium text-chalk">{current.label}</Link>
                </>
              )}
            </nav>

            <div className="ml-auto flex items-center gap-2">
              <button
                onClick={() => setPalette(true)}
                className="flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 text-sm text-chalk/50 transition hover:border-white/25 hover:text-chalk sm:w-64 sm:px-4"
                aria-label="Search the admin (Ctrl K)"
              >
                <Search className="h-4 w-4 shrink-0" aria-hidden />
                <span className="hidden flex-1 text-left sm:block">Search or jump to…</span>
                <kbd className="hidden rounded border border-white/15 px-1.5 py-0.5 font-mono text-[10px] text-chalk/40 sm:block">Ctrl K</kbd>
              </button>
              <Link href="/" target="_blank" className="hidden h-10 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-chalk/55 transition hover:bg-white/5 hover:text-chalk md:flex">
                <ExternalLink className="h-3.5 w-3.5" aria-hidden /> View site
              </Link>

              <div className="relative">
                <button
                  onClick={() => setPanel((p) => (p === "bell" ? null : "bell"))}
                  aria-expanded={panel === "bell"}
                  className="relative grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.04] transition hover:border-white/25"
                  aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
                >
                  <Bell className="h-4 w-4" />
                  {unread > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-yellow px-1 text-[10px] font-bold text-ink ring-2 ring-[#0a0f0c]">{unread}</span>}
                </button>
                {panel === "bell" && (
                  <div className="absolute right-0 top-12 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-white/10 bg-[#0f1512]/95 shadow-[0_30px_80px_-20px_rgba(0,0,0,.8)] backdrop-blur-xl">
                    <p className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
                      <span className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-chalk/55">Notifications</span>
                      {unread > 0 && <span className="text-xs text-yellow">{unread} new</span>}
                    </p>
                    {notifications.length ? (
                      <ul className="max-h-96 divide-y divide-white/[0.05] overflow-y-auto text-sm">
                        {notifications.map((n) => (
                          <li key={n.id}>
                            <Link href={n.href ?? "/admin"} onClick={() => setPanel(null)} className="flex gap-3 px-4 py-3 transition hover:bg-white/[0.04]">
                              <span className={clsx("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.readAt ? "bg-white/15" : "bg-yellow")} aria-hidden />
                              <span className="min-w-0">
                                <span className={clsx("block", !n.readAt && "font-semibold")}>{n.title}</span>
                                {n.body && <span className="block truncate text-xs text-chalk/55">{n.body}</span>}
                                <span className="mt-1 block text-[11px] text-chalk/40">{new Date(n.createdAt).toLocaleString("en-GB", { timeZone: "Africa/Addis_Ababa", dateStyle: "medium", timeStyle: "short" })}</span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="px-4 py-8 text-center text-sm text-chalk/50">You&apos;re all caught up.</p>
                    )}
                  </div>
                )}
              </div>

              <div className="relative lg:hidden">
                <button
                  onClick={() => setPanel((p) => (p === "user" ? null : "user"))}
                  aria-expanded={panel === "user"}
                  className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-sky to-green text-xs font-bold text-ink"
                  aria-label="Account"
                >
                  {initials(user.name)}
                </button>
                {panel === "user" && (
                  <div className="absolute right-0 top-12 w-64 overflow-hidden rounded-2xl border border-white/10 bg-[#0f1512]/95 p-2 shadow-2xl backdrop-blur-xl">
                    <p className="px-3 py-2 text-sm font-medium">{user.name}</p>
                    <p className="px-3 pb-2 text-xs text-chalk/50">{user.role} · {user.email}</p>
                    <Link href="/" target="_blank" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-white/5"><ExternalLink className="h-4 w-4" aria-hidden /> View site</Link>
                    <form action={logout}><button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-danger hover:bg-white/5"><LogOut className="h-4 w-4" aria-hidden /> Sign out</button></form>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main id="admin-main" className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>

      {/* Command palette: Ctrl K */}
      {palette && (
        <div className="fixed inset-0 z-[60] grid place-items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Search the admin">
          <button className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setPalette(false)} aria-label="Close search" />
          <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#0f1512] shadow-[0_40px_120px_-20px_rgba(0,0,0,.9)]">
            <div className="flex items-center gap-3 border-b border-white/[0.07] px-4">
              <Search className="h-4 w-4 text-chalk/40" aria-hidden />
              <label htmlFor="admin-search" className="sr-only">Search the admin</label>
              <input
                id="admin-search"
                ref={searchRef}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setCursor(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setCursor((c) => Math.min(c + 1, matches.length));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setCursor((c) => Math.max(c - 1, 0));
                  } else if (e.key === "Enter") {
                    if (cursor < matches.length) go(matches[cursor].href);
                    else if (q.trim()) go(`/admin/members?q=${encodeURIComponent(q.trim())}`);
                  }
                }}
                placeholder="Go to a page, or search members by name…"
                className="h-14 flex-1 bg-transparent text-[0.95rem] outline-none placeholder:text-chalk/35"
              />
              <kbd className="rounded border border-white/15 px-1.5 py-0.5 font-mono text-[10px] text-chalk/40">Esc</kbd>
            </div>
            <ul className="max-h-[50vh] overflow-y-auto p-2 text-sm">
              {matches.map((m, i) => {
                const Icon = iconFor(m.href);
                return (
                  <li key={m.href}>
                    <button
                      onMouseEnter={() => setCursor(i)}
                      onClick={() => go(m.href)}
                      className={clsx("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left", cursor === i ? "bg-white/[0.07]" : "")}
                    >
                      <Icon className="h-4 w-4 text-chalk/50" aria-hidden />
                      <span className="flex-1">{m.label}</span>
                      <span className="text-xs text-chalk/35">{m.group}</span>
                      {cursor === i && <CornerDownLeft className="h-3.5 w-3.5 text-chalk/40" aria-hidden />}
                    </button>
                  </li>
                );
              })}
              {q.trim() && (
                <li>
                  <button
                    onMouseEnter={() => setCursor(matches.length)}
                    onClick={() => go(`/admin/members?q=${encodeURIComponent(q.trim())}`)}
                    className={clsx("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sky", cursor === matches.length ? "bg-white/[0.07]" : "")}
                  >
                    <Users className="h-4 w-4" aria-hidden /> Search members for “{q.trim()}”
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
