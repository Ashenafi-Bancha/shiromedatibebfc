import type { Metadata } from "next";
import { Search } from "lucide-react";
import { getPlayers, getTeams } from "@/server/queries";
import { Container, EmptyState, PageHero } from "@/components/ui/primitives";
import { PlayerCard } from "@/components/ui/cards";
import { POSITION_LABEL } from "@/lib/site";
import { getT } from "@/i18n/server";

export const metadata: Metadata = {
  title: "Players",
  description: "Meet the players of Shiromeda Tibeb FC, from the academy to the Main Team.",
  alternates: { canonical: "/players" },
};

type SP = Promise<{ q?: string; team?: string; position?: string; season?: string }>;

export default async function PlayersPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const filters = {
    q: sp.q?.slice(0, 60) || undefined,
    team: sp.team || undefined,
    position: sp.position && sp.position in POSITION_LABEL ? sp.position : undefined,
    season: sp.season?.slice(0, 12) || undefined,
  };
  const [players, teams, { t }] = await Promise.all([getPlayers(filters), getTeams(), getT()]);
  const filtered = Object.values(filters).some(Boolean);
  const featured = filtered ? [] : players.filter((p) => p.featured);
  const rest = filtered ? players : players.filter((p) => !p.featured);

  return (
    <>
      <PageHero eyebrow={t("Players")} title={t("The squad book")} lead={t("Approved player profiles across every team. Youth players appear only with consent, and the club decides what is shown.")} />
      <section className="bg-ink pb-24 text-chalk sm:pb-32">
        <Container>
          <form role="search" className="grid gap-3 rounded-[var(--radius-card)] border border-white/10 bg-white/[0.03] p-4 backdrop-blur sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]" action="/players">
            <label className="relative">
              <span className="sr-only">{t("Search players")}</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 opacity-50" aria-hidden />
              <input name="q" defaultValue={filters.q} placeholder={t("Search by name")} className="field !pl-11" />
            </label>
            <label>
              <span className="sr-only">{t("Team")}</span>
              <select name="team" defaultValue={filters.team ?? ""} className="field">
                <option value="">{t("All teams")}</option>
                {teams.map((tm) => (
                  <option key={tm.slug} value={tm.slug}>{t(tm.name)}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="sr-only">{t("Position")}</span>
              <select name="position" defaultValue={filters.position ?? ""} className="field">
                <option value="">{t("All positions")}</option>
                {Object.entries(POSITION_LABEL).map(([k, v]) => (
                  <option key={k} value={k}>{t(v)}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="sr-only">{t("Season")}</span>
              <input name="season" defaultValue={filters.season} placeholder={t("Season e.g. 2017")} className="field" />
            </label>
            <button className="rounded-full bg-yellow px-6 py-3 text-sm font-semibold uppercase tracking-[0.08em] text-ink transition-colors hover:bg-chalk">{t("Filter")}</button>
          </form>

          {featured.length > 0 && (
            <>
              <h2 className="eyebrow mb-6 mt-16 text-yellow">{t("Featured")}</h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {featured.map((p) => <PlayerCard key={p.id} p={p} />)}
              </div>
            </>
          )}
          {rest.length > 0 ? (
            <>
              <h2 className="eyebrow mb-6 mt-16 text-chalk/60">{filtered ? t(rest.length === 1 ? "{n} result" : "{n} results", { n: rest.length }) : t("All players")}</h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {rest.map((p) => <PlayerCard key={p.id} p={p} />)}
              </div>
            </>
          ) : (
            featured.length === 0 && (
              <EmptyState className="mt-16" title={filtered ? t("No players match") : t("Profiles coming soon")} body={filtered ? t("Try a different name, team or position.") : t("Player profiles are published once the club has approved them.")} />
            )
          )}
        </Container>
      </section>
    </>
  );
}
