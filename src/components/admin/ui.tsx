import Link from "next/link";
import clsx from "clsx";
import type { ReactNode } from "react";

export function AdminHeader({ title, sub, actions, back }: { title: string; sub?: ReactNode; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        {back && <Link href={back.href} className="eyebrow mb-2 inline-block text-chalk/50 hover:text-chalk">← {back.label}</Link>}
        <h1 className="display text-4xl sm:text-5xl">{title}</h1>
        {sub && <div className="mt-1 text-sm text-chalk/60">{sub}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ title, children, className, actions }: { title?: string; children: ReactNode; className?: string; actions?: ReactNode }) {
  return (
    <section className={clsx("rounded-md border border-white/10 bg-ink p-5", className)}>
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="eyebrow text-chalk/60">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, href, tone }: { label: string; value: ReactNode; href?: string; tone?: "yellow" | "sky" | "green" | "danger" }) {
  const body = (
    <div className={clsx("h-full rounded-md border bg-ink p-5 transition-colors", href && "hover:border-white/30", tone === "yellow" ? "border-yellow/30" : tone === "danger" ? "border-danger/40" : "border-white/10")}>
      <p className="eyebrow text-chalk/50">{label}</p>
      <p className={clsx("display mt-2 text-4xl", tone === "yellow" && "text-yellow", tone === "sky" && "text-sky", tone === "green" && "text-green", tone === "danger" && "text-danger")}>{value}</p>
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

export function Flash({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p role="status" className="mb-6 rounded-md border border-sky/40 bg-sky/10 px-4 py-3 text-sm">{msg}</p>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-md border border-dashed border-white/15 px-4 py-10 text-center text-sm text-chalk/55">{children}</p>;
}

export function Pill({ children, color }: { children: ReactNode; color?: string }) {
  return (
    <span className="inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider" style={{ borderColor: color ?? "rgba(255,255,255,.2)", color: color ?? undefined }}>
      {children}
    </span>
  );
}

export const btn = "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] transition-colors disabled:opacity-50";
export const btnPrimary = `${btn} bg-yellow text-ink hover:bg-chalk`;
export const btnGhost = `${btn} border border-white/15 hover:border-white/40`;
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
      <div className="hidden overflow-hidden rounded-md border border-white/10 md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-white/[0.03] font-mono text-[11px] uppercase tracking-wider text-chalk/50">
            <tr>{columns.map((c) => <th key={c.label} scope="col" className="px-4 py-3 font-normal">{c.label}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {rows.map((r, i) => (
              <tr key={i} className="hover:bg-white/[0.02]">
                {columns.map((c, j) => (
                  <td key={c.label} className="px-4 py-3 align-middle">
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
            <div className="rounded-md border border-white/10 bg-ink p-4">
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
