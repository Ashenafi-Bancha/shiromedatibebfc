import Link from "next/link";
import clsx from "clsx";
import type { MessageStatus } from "@prisma/client";
import { requirePermission } from "@/server/auth";
import { db } from "@/server/db";
import { updateMessage } from "@/server/actions/admin";
import { AdminHeader, Empty, Flash, Panel, Pill, btnGhost, btnPrimary } from "@/components/admin/ui";
import { PendingButton } from "@/components/admin/ConfirmButton";

export const metadata = { title: "Contact messages" };

const STATUSES: MessageStatus[] = ["NEW", "READ", "REPLIED", "ARCHIVED"];
const dt = (d: Date) => d.toLocaleString("en-GB", { timeZone: "Africa/Addis_Ababa", dateStyle: "medium", timeStyle: "short" });

export default async function Messages({ searchParams }: { searchParams: Promise<{ status?: string; open?: string; msg?: string }> }) {
  await requirePermission("messages.manage");
  const sp = await searchParams;
  const status = STATUSES.includes(sp.status as MessageStatus) ? (sp.status as MessageStatus) : undefined;
  const rows = await db.contactMessage.findMany({ where: status ? { status } : { status: { not: "ARCHIVED" } }, orderBy: { createdAt: "desc" }, take: 150 });
  const open = rows.find((r) => r.id === sp.open) ?? null;
  const base = (extra: Record<string, string>) => `/admin/messages?${new URLSearchParams({ ...(status ? { status } : {}), ...extra })}`;

  return (
    <>
      <AdminHeader title="Contact messages" />
      <Flash msg={sp.msg} />
      <nav className="mb-6 flex flex-wrap gap-2" aria-label="Filter messages">
        <Link href="/admin/messages" className={clsx(btnGhost, !status && "border-yellow text-yellow")}>Inbox</Link>
        {STATUSES.map((s) => <Link key={s} href={`/admin/messages?status=${s}`} className={clsx(btnGhost, status === s && "border-yellow text-yellow")}>{s.toLowerCase()}</Link>)}
      </nav>
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div>
          {rows.length ? (
            <ul className="divide-y divide-white/5 overflow-hidden rounded-md border border-white/10 bg-ink">
              {rows.map((m) => (
                <li key={m.id}>
                  <Link href={base({ open: m.id })} aria-current={open?.id === m.id ? "true" : undefined} className={clsx("block px-4 py-3 text-sm hover:bg-white/5", open?.id === m.id && "bg-white/5")}>
                    <div className="flex items-center justify-between gap-2">
                      <span className={clsx("truncate", m.status === "NEW" && "font-semibold")}>{m.name}</span>
                      <span className="shrink-0 text-[11px] text-chalk/45">{dt(m.createdAt)}</span>
                    </div>
                    <p className="truncate text-chalk/60">{m.subject}</p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <Empty>No messages here.</Empty>}
        </div>
        {open ? (
          <Panel>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">{open.subject}</h2>
                <p className="text-sm text-chalk/60">{open.name} · <a className="text-sky underline" href={`mailto:${open.email}?subject=${encodeURIComponent("Re: " + open.subject)}`}>{open.email}</a>{open.phone && <> · <a className="text-sky underline" href={`tel:${open.phone}`}>{open.phone}</a></>}</p>
                <p className="text-xs text-chalk/45">{open.category} · {dt(open.createdAt)}</p>
              </div>
              <Pill>{open.status.toLowerCase()}</Pill>
            </div>
            <p className="mt-5 whitespace-pre-line text-sm leading-relaxed">{open.message}</p>
            {open.notes && <p className="mt-5 whitespace-pre-line rounded border border-white/10 p-3 text-xs text-chalk/70">{open.notes}</p>}
            <form action={updateMessage.bind(null, open.id)} className="mt-6 grid gap-3 sm:grid-cols-[180px_1fr_auto] sm:items-end">
              <div>
                <label htmlFor="status" className="eyebrow mb-1 block text-chalk/50">Status</label>
                <select id="status" name="status" defaultValue={open.status === "NEW" ? "READ" : open.status} className="field !py-2 text-sm">
                  {STATUSES.map((s) => <option key={s} value={s}>{s.toLowerCase()}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="addNote" className="eyebrow mb-1 block text-chalk/50">Internal note</label>
                <input id="addNote" name="addNote" maxLength={1000} className="field !py-2 text-sm" />
              </div>
              <PendingButton className={btnPrimary}>Update</PendingButton>
            </form>
          </Panel>
        ) : (
          <div className="hidden lg:block"><Empty>Select a message to read it.</Empty></div>
        )}
      </div>
    </>
  );
}
