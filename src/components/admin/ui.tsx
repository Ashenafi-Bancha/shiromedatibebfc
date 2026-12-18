import Link from "next/link";
import clsx from "clsx";
import type { ReactNode } from "react";
import { ArrowUpRight, CheckCircle2, type LucideIcon } from "lucide-react";

export function AdminHeader({ title, sub, actions, back, eyebrow }: { title: string; sub?: ReactNode; actions?: ReactNode; back?: { href: string; label: string }; eyebrow?: string }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div className="min-w-0">
        {back ? (
          <Link href={back.href} className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-chalk/60 transition hover:border-white/25 hover:text-chalk">
            ← {back.label}
          </Link>
        ) : eyebrow ? (
          <p className="mb-3 flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.2em] text-yellow/80">
            <span className="h-1.5 w-1.5 rotate-45 bg-yellow" aria-hidden />
            {eyebrow}
          </p>
        ) : null}
        <h1 className="display text-[2.4rem] leading-[0.95] sm:text-5xl">{title}</h1>
        {sub && <div className="mt-2 text-sm text-chalk/55">{sub}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const card = "rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.045] to-white/[0.015] shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset,0_20px_50px_-30px_rgba(0,0,0,0.8)]";

export function Panel({ title, children, className, actions }: { title?: string; children: ReactNode; className?: string; actions?: ReactNode }) {
  return (
    <section className={clsx(card, "p-5 sm:p-6", className)}>
      {(title || actions) && (
        <div className="mb-5 flex items-center justify-between gap-3">
          {title && <h2 className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-chalk/55">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

const TONE = {
  yellow: { text: "text-yellow", glow: "from-yellow/20", ring: "group-hover:border-yellow/40", icon: "bg-yellow/15 text-yellow" },
  sky: { text: "text-sky", glow: "from-sky/20", ring: "group-hover:border-sky/40", icon: "bg-sky/15 text-sky" },
  green: { text: "text-green", glow: "from-green/20", ring: "group-hover:border-green/40", icon: "bg-green/15 text-green" },
  danger: { text: "text-danger", glow: "from-danger/20", ring: "group-hover:border-danger/40", icon: "bg-danger/15 text-danger" },
  none: { text: "text-chalk", glow: "from-white/[0.06]", ring: "group-hover:border-white/25", icon: "bg-white/[0.06] text-chalk/70" },
} as const;

export function Stat({ label, value, href, tone, icon: Icon, hint }: { label: string; value: ReactNode; href?: string; tone?: "yellow" | "sky" | "green" | "danger"; icon?: LucideIcon; hint?: string }) {
  const t = TONE[tone ?? "none"];
  const body = (
    <div className={clsx(card, "group relative h-full overflow-hidden p-5 transition-all duration-300", href && clsx(t.ring, "hover:-translate-y-0.5"))}>
      <div className={clsx("pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br to-transparent opacity-60 blur-2xl", t.glow)} aria-hidden />
      <div className="relative flex items-start justify-between gap-3">
        <p className="text-[0.8rem] font-medium text-chalk/60">{label}</p>
        {Icon && (
          <span className={clsx("grid h-9 w-9 shrink-0 place-items-center rounded-xl", t.icon)}>
            <Icon className="h-[1.05rem] w-[1.05rem]" aria-hidden />
          </span>
        )}
      </div>
      <p className={clsx("display relative mt-3 text-[2.6rem] leading-none", tone ? t.text : "text-chalk")}>{value}</p>
      {(hint || href) && (
        <p className="relative mt-3 flex items-center gap-1 text-xs text-chalk/40 transition group-hover:text-chalk/70">
          {hint ?? "Open"} {href && <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />}
        </p>
      )}
    </div>
  );
  return href ? <Link href={href} className="block h-full rounded-2xl">{body}</Link> : body;
}

export function Flash({ msg }: { msg?: string }) {
  if (!msg) return null;
  return (
    <p role="status" className="mb-6 flex items-center gap-3 rounded-xl border border-sky/30 bg-sky/[0.08] px-4 py-3 text-sm">
      <CheckCircle2 className="h-4 w-4 shrink-0 text-sky" aria-hidden /> {msg}
    </p>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.015] px-6 py-12 text-center">
      <span className="mb-4 flex gap-1.5" aria-hidden>
        <span className="h-2 w-2 rotate-45 bg-sky/60" />
        <span className="h-2 w-2 rotate-45 bg-yellow/70" />
        <span className="h-2 w-2 rotate-45 bg-green/60" />
      </span>
      <p className="max-w-md text-sm text-chalk/55">{children}</p>
    </div>
  );
}

export function Pill({ children, color }: { children: ReactNode; color?: string }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
      style={{ borderColor: color ? `${color}55` : "rgba(255,255,255,.15)", color: color ?? undefined, background: color ? `${color}14` : "rgba(255,255,255,.04)" }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: color ?? "rgba(255,255,255,.5)" }} aria-hidden />
      {children}
    </span>
  );
}

export const btn = "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[0.78rem] font-semibold tracking-[0.02em] transition-all duration-200 disabled:opacity-50 active:scale-[0.98]";
export const btnPrimary = `${btn} bg-yellow text-ink shadow-[0_8px_24px_-10px_rgba(252,238,46,.6)] hover:bg-chalk`;
export const btnGhost = `${btn} border border-white/15 bg-white/[0.03] hover:border-white/35 hover:bg-white/[0.06]`;
export const btnDanger = `${btn} border border-danger/50 text-danger hover:bg-danger hover:text-ink`;
export const btnGreen = `${btn} bg-green text-ink hover:bg-chalk`;

/**
 * Responsive data list: a table on wide screens, stacked cards on phones
 * (the brief asks to avoid forcing horizontal scrolling on mobile).
 */
export function DataList<T>({ rows, columns, rowHref, empty }: { rows: T[]; columns: { label: string; cell: (r: T) => ReactNode; primary?: boolean }[]; rowHref?: (r: T) => string; empty: ReactNode }) {
  if (!rows.length) return <Empty>{empty}</Empty>;
  return (
    <>
      <div className="hidden overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/[0.08] bg-white/[0.03] font-mono text-[10.5px] uppercase tracking-[0.14em] text-chalk/45">
            <tr>{columns.map((c) => <th key={c.label} scope="col" className="px-5 py-3.5 font-normal">{c.label}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {rows.map((r, i) => (
              <tr key={i} className="transition-colors hover:bg-white/[0.035]">
                {columns.map((c, j) => (
                  <td key={c.label} className="px-5 py-3.5 align-middle">
                    {j === 0 && rowHref ? <Link href={rowHref(r)} className="font-medium hover:text-yellow">{c.cell(r)}</Link> : c.cell(r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="space-y-2 md:hidden">
        {rows.map((r, i) => {
          const inner = (
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
              <p className="font-medium">{columns[0].cell(r)}</p>
              <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                {columns.slice(1).map((c) => (
                  <div key={c.label} className="contents">
                    <dt className="text-chalk/45">{c.label}</dt>
                    <dd>{c.cell(r)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          );
          return <li key={i}>{rowHref ? <Link href={rowHref(r)}>{inner}</Link> : inner}</li>;
        })}
      </ul>
    </>
  );
}

export function Pagination({ page, pages, base }: { page: number; pages: number; base: string }) {
  if (pages <= 1) return null;
  const href = (p: number) => `${base}${base.includes("?") ? "&" : "?"}page=${p}`;
  return (
    <nav aria-label="Pagination" className="mt-6 flex items-center justify-between text-sm">
      {page > 1 ? <Link className={btnGhost} href={href(page - 1)}>Previous</Link> : <span />}
      <span className="text-chalk/50">Page {page} of {pages}</span>
      {page < pages ? <Link className={btnGhost} href={href(page + 1)}>Next</Link> : <span />}
    </nav>
  );
}
