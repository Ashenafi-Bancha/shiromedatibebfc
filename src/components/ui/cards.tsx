import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { ArrowUpRight, MapPin } from "lucide-react";
import { formatDate, formatTime, POSITION_LABEL } from "@/lib/site";
import { TiltCard } from "./motion";
import { getT } from "@/i18n/server";

type MatchLike = {
  slug: string;
  opponent: string;
  isHome: boolean;
  kickoff: Date;
  status: string;
  goalsFor: number | null;
  goalsAgainst: number | null;
  team: { name: string };
  venue: { name: string } | null;
  competition: { name: string } | null;
};

const STATUS: Record<string, string> = { SCHEDULED: "Upcoming", LIVE: "Live", FULL_TIME: "Full time", POSTPONED: "Postponed", CANCELLED: "Cancelled" };

export async function MatchRow({ m, tone = "dark" }: { m: MatchLike; tone?: "dark" | "light" }) {
  const { t, lang } = await getT();
  const us = t("Shiromeda Tibeb FC");
  const teamName = m.team.name === "Main Team" ? "" : t(m.team.name);
  const played = m.status === "FULL_TIME" && m.goalsFor !== null && m.goalsAgainst !== null;
  const home = m.isHome ? `${us} ${teamName}`.trim() : m.opponent;
  const away = m.isHome ? m.opponent : `${us} ${teamName}`.trim();
  const hs = m.isHome ? m.goalsFor : m.goalsAgainst;
  const as = m.isHome ? m.goalsAgainst : m.goalsFor;
  const outcome = played ? (m.goalsFor! > m.goalsAgainst! ? "W" : m.goalsFor! < m.goalsAgainst! ? "L" : "D") : null;
  return (
    <Link
      href={`/matches/${m.slug}`}
      className={clsx(
        "group grid grid-cols-[auto_1fr_auto] items-center gap-4 border-b py-5 transition-colors duration-500 sm:grid-cols-[140px_1fr_auto] sm:gap-8",
        tone === "dark" ? "border-white/10 hover:bg-white/[0.03]" : "border-weave/10 hover:bg-weave/[0.03]",
      )}
    >
      <div className="font-mono text-xs uppercase leading-relaxed tracking-[0.1em] opacity-70">
        <time dateTime={new Date(m.kickoff).toISOString()}>
          {formatDate(m.kickoff, { day: "2-digit", month: "short" }, lang)}
          <br />
          {formatTime(m.kickoff)}
        </time>
      </div>
      <div className="min-w-0">
        <p className="eyebrow mb-1 truncate opacity-60">
          {t(m.competition?.name ?? "Fixture")} · {t(m.team.name)}
        </p>
        <p className="display truncate text-2xl sm:text-3xl">
          {home} <span className="opacity-40">{t("v")}</span> {away}
        </p>
        {m.venue && (
          <p className="mt-1 flex items-center gap-1.5 truncate text-xs opacity-60">
            <MapPin className="h-3 w-3" aria-hidden /> {m.venue.name}
          </p>
        )}
      </div>
      <div className="flex items-center gap-3">
        {played ? (
          <>
            <span className="display text-3xl tabular-nums sm:text-4xl">
              {hs}–{as}
            </span>
            <span
              className={clsx(
                "grid h-7 w-7 place-items-center rounded-full font-mono text-xs font-bold text-ink",
                outcome === "W" ? "bg-green" : outcome === "D" ? "bg-yellow" : "bg-chalk-3",
              )}
              aria-label={outcome === "W" ? t("Win") : outcome === "D" ? t("Draw") : t("Loss")}
            >
              {lang === "am" ? (outcome === "W" ? "አሸ" : outcome === "D" ? "አቻ" : "ተሸ") : outcome}
            </span>
          </>
        ) : (
          <span className={clsx("rounded-full border px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.12em]", m.status === "LIVE" ? "border-danger text-danger" : "opacity-70")}>
            {t(STATUS[m.status])}
          </span>
        )}
        <ArrowUpRight className="hidden h-5 w-5 opacity-40 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:opacity-100 sm:block" aria-hidden />
      </div>
    </Link>
  );
}

type NewsLike = { slug: string; title: string; excerpt: string; coverUrl: string | null; publishedAt: Date | null; category: { name: string } | null };

export async function NewsCard({ a, big, tone = "light" }: { a: NewsLike; big?: boolean; tone?: "dark" | "light" }) {
  const { t, lang } = await getT();
  return (
    <Link href={`/news/${a.slug}`} className="group flex h-full flex-col" data-cursor={t("Read")}>
      <div className={clsx("relative overflow-hidden rounded-[var(--radius-card)]", big ? "aspect-[16/11]" : "aspect-[4/3]", tone === "light" ? "bg-chalk-2" : "bg-ink-3")}>
        {a.coverUrl ? (
          <Image src={a.coverUrl} alt="" fill sizes={big ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 25vw, 100vw"} className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-out)] group-hover:scale-105" />
        ) : (
          <div className="tibeb-field absolute inset-0 text-sky/30" />
        )}
      </div>
      <div className="mt-4 flex items-center gap-3 font-mono text-[0.68rem] uppercase tracking-[0.12em] opacity-60">
        {a.category && <span>{t(a.category.name)}</span>}
        {a.publishedAt && <time dateTime={new Date(a.publishedAt).toISOString()}>{formatDate(a.publishedAt, undefined, lang)}</time>}
      </div>
      <h3 className={clsx("display mt-2 transition-colors group-hover:text-sky-deep", big ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl")}>{a.title}</h3>
      {big && a.excerpt && <p className="mt-3 max-w-xl opacity-70">{a.excerpt}</p>}
    </Link>
  );
}

type PlayerLike = { slug: string; fullName: string; photoUrl: string | null; showPhoto: boolean; jerseyNumber: number | null; position: string | null; team: { name: string } | null };

export async function PlayerCard({ p }: { p: PlayerLike }) {
  const { t } = await getT();
  return (
    <Link href={`/players/${p.slug}`} className="block" data-cursor={t("View")}>
      <TiltCard className="overflow-hidden rounded-[var(--radius-card)] bg-ink-3">
        <div className="relative aspect-[3/4]">
          {p.photoUrl && p.showPhoto ? (
            <Image src={p.photoUrl} alt={p.fullName} fill sizes="(min-width:1024px) 22vw, (min-width:640px) 45vw, 90vw" className="object-cover" />
          ) : (
            <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-sky/30 via-ink-3 to-green/20">
              <span className="display text-7xl text-chalk/20">{p.fullName.split(" ").map((n) => n[0]).join("").slice(0, 2)}</span>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
          {p.jerseyNumber !== null && (
            <span className="display absolute right-4 top-3 text-6xl text-yellow [text-shadow:0_4px_30px_rgba(0,0,0,.5)]" style={{ transform: "translateZ(40px)" }}>
              {p.jerseyNumber}
            </span>
          )}
          <div className="absolute inset-x-0 bottom-0 p-5" style={{ transform: "translateZ(30px)" }}>
            <p className="eyebrow text-sky">{[p.position && t(POSITION_LABEL[p.position]), p.team?.name && t(p.team.name)].filter(Boolean).join(" · ")}</p>
            <p className="display mt-1 text-3xl text-chalk">{p.fullName}</p>
          </div>
        </div>
      </TiltCard>
    </Link>
  );
}
