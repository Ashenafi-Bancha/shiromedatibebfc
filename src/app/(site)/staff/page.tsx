import type { Metadata } from "next";
import Image from "next/image";
import { getStaff } from "@/server/queries";
import { Container, EmptyState, PageHero } from "@/components/ui/primitives";
import { FadeIn, TiltCard } from "@/components/ui/motion";
import type { T } from "@/i18n";
import { getT } from "@/i18n/server";

export const metadata: Metadata = {
  title: "Coaches & Staff",
  description: "The coaching and management staff of Shiromeda Tibeb FC.",
  alternates: { canonical: "/staff" },
};
export const revalidate = 300;

type StaffRow = Awaited<ReturnType<typeof getStaff>>[number];

function Person({ s, t }: { s: StaffRow; t: T }) {
  return (
    <details className="group">
      <summary className="cursor-pointer list-none">
        <TiltCard max={6} className="overflow-hidden rounded-[var(--radius-card)] bg-ink-3">
          <div className="relative aspect-[3/4]">
            {s.photoUrl ? (
              <Image src={s.photoUrl} alt={s.name} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />
            ) : (
              <div className="tibeb-field absolute inset-0 text-sky/20" />
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink to-transparent p-5 pt-16">
              <p className="eyebrow text-sky">{t(s.role)}{s.team ? ` · ${t(s.team.name)}` : ""}</p>
              <p className="display mt-1 text-3xl text-chalk">{s.name}</p>
            </div>
          </div>
        </TiltCard>
        <span className="eyebrow mt-3 inline-block text-chalk/50 group-open:hidden">{t("Read profile")} +</span>
      </summary>
      <div className="mt-4 space-y-3 text-sm text-chalk/75">
        {s.bio && <p>{s.bio}</p>}
        {s.experience && <p><strong className="text-chalk">{t("Experience:")}</strong> {s.experience}</p>}
        {s.qualifications && <p><strong className="text-chalk">{t("Qualifications:")}</strong> {s.qualifications}</p>}
        {s.achievements && <p><strong className="text-chalk">{t("Achievements:")}</strong> {s.achievements}</p>}
        {s.responsibilities && <p><strong className="text-chalk">{t("Responsibilities:")}</strong> {s.responsibilities}</p>}
      </div>
    </details>
  );
}

export default async function StaffPage() {
  const [staff, { t }] = await Promise.all([getStaff(), getT()]);
  const groups = [
    { key: "COACHING", title: "Coaching staff" },
    { key: "MANAGEMENT", title: "Club management" },
  ] as const;
  return (
    <>
      <PageHero eyebrow={t("Staff")} title={t("The people behind the pathway")} lead={t("Coaches who teach the game, and the people who keep the club running.")} />
      <section className="bg-ink pb-24 text-chalk sm:pb-32">
        <Container className="space-y-20">
          {staff.length === 0 && (
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <EmptyState title={t("Staff profiles coming soon")} body={t("Profiles are published once each person has approved their information.")} />
              <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)]">
                <Image src="/images/coach-1.webp" alt={t("A Shiromeda Tibeb FC coach on the training pitch")} fill sizes="(min-width:1024px) 45vw, 90vw" className="object-cover" />
              </div>
            </div>
          )}
          {groups.map((g) => {
            const list = staff.filter((s) => s.group === g.key);
            if (!list.length) return null;
            return (
              <div key={g.key}>
                <h2 className="display text-[length:var(--text-display-md)]">{t(g.title)}</h2>
                <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {list.map((s, i) => (
                    <FadeIn as="li" key={s.id} delay={i * 0.05}>
                      <Person s={s} t={t} />
                    </FadeIn>
                  ))}
                </ul>
              </div>
            );
          })}
        </Container>
      </section>
    </>
  );
}
